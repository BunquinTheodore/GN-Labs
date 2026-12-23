"use client";

import { useEffect, useEffectEvent, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { flushSync } from "react-dom";
import { CheckCircle2 } from "lucide-react";
import {
  goBack,
  goTo,
  hasMoved,
  readDraft,
  readPlace,
  saveDraft,
  useAssessmentMemory,
} from "@/components/assessment-memory";
import { ButtonLink } from "@/components/deck/primitives";
import { ErrorLine, SendButton } from "@/components/form-kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MAX_TEXT, answerError, emailError, firstOpenStep, questions, type Question } from "@/lib/assessment";
import { cn } from "@/lib/utils";

// Steps: one per question, then email, then review.
const EMAIL_STEP = questions.length;
const REVIEW_STEP = questions.length + 1;
const TOTAL = questions.length + 2;

const CONSENT_ERROR = "Tick the box so we can email you your plan.";

export function AssessmentForm() {
  const { draft, place } = useAssessmentMemory();
  const { answers, email, name } = draft;
  const [consent, setConsent] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [website, setWebsite] = useState("");
  const [trouble, setTrouble] = useState<{ step: number; errors: Record<string, string>; message?: string } | null>(
    null,
  );
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  // Never past a step that still needs an answer, wherever the browser's history points.
  const open = firstOpenStep(answers, email, consent);
  const step = Math.min(place.step, open);
  const errors = trouble?.step === step ? trouble.errors : {};
  const message = trouble?.step === step ? trouble.message : undefined;

  // Focus follows to the new step's heading, but not on the first render.
  const shown = useRef(step);
  useEffect(() => {
    if (shown.current === step && !sentTo) return;
    shown.current = step;
    const heading = cardRef.current?.querySelector<HTMLElement>("[data-at=now] h2");
    if (!heading || !hasMoved()) return;
    heading.focus({ preventScroll: true });
    // Out of view, as after a long step on a phone: show the card from its top.
    const { top, bottom } = heading.getBoundingClientRect();
    const header = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
    if (top < header || bottom > window.innerHeight) cardRef.current?.scrollIntoView();
  }, [step, sentTo]);

  // Leave the history entries that lead nowhere: steps that are not open yet, and all of them once it is sent.
  const settle = useEffectEvent(() => {
    const wanted = readPlace().step;
    if (sentTo) return history.go(wanted === 0 ? -1 : -wanted);
    const now = readDraft();
    const reachable = firstOpenStep(now.answers, now.email, consent);
    if (wanted > reachable) history.go(reachable - wanted);
  });
  useEffect(() => {
    settle();
    const onPop = () => settle();
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  /** Called on every change: an error goes once it no longer applies, and no new one appears while typing. */
  function recheck(key: string, now: string | null) {
    if (!trouble || !errors[key] || errors[key] === now) return;
    setTrouble({ step, errors: { ...errors, [key]: "" } });
  }

  function refuse(found: Record<string, string>, text?: string) {
    flushSync(() => setTrouble({ step, errors: found, message: text }));
    const pane = cardRef.current?.querySelector("[data-at=now]");
    const wrong = pane?.querySelector<HTMLElement>("[aria-invalid=true]") ?? (question && pane?.querySelector("input"));
    if (wrong instanceof HTMLElement) wrong.focus();
  }

  async function send() {
    setSending(true);
    setTrouble(null);
    try {
      const res = await fetch("/api/assessment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers, email, name, consent, marketingOptIn, website }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        // Shown first, or clearing the draft would flash an empty first step.
        flushSync(() => setSentTo(email.trim()));
        saveDraft(null);
      } else {
        refuse(json.errors ?? {}, json.message ?? "Something went wrong. Try again.");
      }
    } catch {
      refuse({}, "Could not reach the server. Check your connection and try again.");
    }
    setSending(false);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    if (step === REVIEW_STEP) return void send();

    const found: Record<string, string> = {};
    if (question) {
      const error = answerError(question, answers[question.id]);
      if (error) found[question.id] = error;
    } else {
      const badEmail = emailError(email);
      if (badEmail) found.email = badEmail;
      if (!consent) found.consent = CONSENT_ERROR;
    }
    if (Object.keys(found).length > 0) return refuse(found);

    setTrouble(null);
    // After "Change" on the review, Continue returns to the review.
    if (place.editing) goBack();
    else goTo(step + 1);
  }

  const question = step < EMAIL_STEP ? questions[step] : null;
  const answered = (i: number) =>
    sentTo !== null ||
    (i < EMAIL_STEP ? !answerError(questions[i], answers[questions[i].id]) : i === EMAIL_STEP && consent && !emailError(email));

  return (
    <div ref={cardRef} id="assessment" className="gn-frame theme-dark scroll-mt-4 p-6 sm:p-8">
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-semibold text-brand-text">Free AI starting plan</span>
        {!sentTo && (
          <span className="text-mist-dim" aria-live="polite">
            Step {step + 1} of {TOTAL}
          </span>
        )}
      </div>
      {/* One box per step: it fills when the step is answered, and the open one has the bright outline. */}
      <div aria-hidden="true" className="mt-3 flex gap-1.5">
        {Array.from({ length: TOTAL }, (_, i) => (
          <span
            key={i}
            className={cn(
              "h-2 flex-1 border transition-colors duration-200",
              sentTo ? "border-lime" : i === step ? "border-mist" : "border-mist/35",
            )}
          >
            <span
              className={cn(
                "block h-full origin-left bg-lime transition-transform duration-250 ease-out",
                answered(i) ? "scale-x-100" : "scale-x-0",
              )}
            />
          </span>
        ))}
      </div>

      {sentTo ? (
        <div data-at="now" className="mt-8 flex flex-col items-start gap-4">
          <CheckCircle2 className="gn-drawn size-10 text-brand-text" aria-hidden="true" />
          <h2 tabIndex={-1} aria-describedby="assessment-next" className="text-2xl">
            Your answers are in
          </h2>
          <p id="assessment-next" className="max-w-full">
            We will write your AI starting plan and send it to{" "}
            <strong className="wrap-anywhere">{sentTo}</strong>. Look for an
            email from the GN Labs team, and check spam if you do not see it.
          </p>
          <p className="text-mist-dim">Want to talk it through sooner?</p>
          <ButtonLink href="/consultation">Book a consultation</ButtonLink>
        </div>
      ) : (
        <form noValidate onSubmit={handleSubmit} className="mt-7">
          <div className="grid">
            {questions.map((q, i) => (
              <Pane key={q.id} id={q.id} title={q.label} at={i} step={step}>
                <QuestionField
                  question={q}
                  value={answers[q.id] ?? []}
                  error={errors[q.id]}
                  onChange={(value) => {
                    saveDraft({ ...draft, answers: { ...answers, [q.id]: value } });
                    recheck(q.id, answerError(q, value));
                  }}
                />
              </Pane>
            ))}

            <Pane id="email" title="Where should we send your plan?" at={EMAIL_STEP} step={step} tall>
              <p className="text-sm text-mist-dim">
                A person on our team reads your answers and emails the plan to
                this address, so we need one you check.
              </p>
              <div className="mt-5">
                <Label htmlFor="lead-email" className="mb-1.5">Business email</Label>
                <Input
                  id="lead-email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => {
                    saveDraft({ ...draft, email: e.target.value });
                    recheck("email", emailError(e.target.value));
                  }}
                  onBlur={() => {
                    const error = email.trim() && emailError(email);
                    if (error) setTrouble({ step, errors: { ...errors, email: error } });
                  }}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "lead-email-error" : undefined}
                />
                <ErrorLine id="lead-email-error" message={errors.email} />
              </div>
              <div>
                <Label htmlFor="lead-name" className="mb-1.5">Your name (optional)</Label>
                <Input
                  id="lead-name"
                  autoComplete="name"
                  maxLength={120}
                  value={name}
                  onChange={(e) => saveDraft({ ...draft, name: e.target.value })}
                />
              </div>
              {/* Honeypot: hidden from people, filled in by naive bots. */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
              <label className="mt-4 flex cursor-pointer gap-3 py-2 text-sm">
                <input
                  type="checkbox"
                  className="gn-tick mt-0.5"
                  checked={consent}
                  onChange={(e) => {
                    setConsent(e.target.checked);
                    recheck("consent", e.target.checked ? null : CONSENT_ERROR);
                  }}
                  aria-invalid={Boolean(errors.consent)}
                  aria-describedby={errors.consent ? "lead-consent-error" : undefined}
                />
                <span>
                  I agree that GN Labs may store my answers and email address,
                  and email me about my starting plan. (Required)
                </span>
              </label>
              <ErrorLine id="lead-consent-error" message={errors.consent} className="pt-0 pl-8" />
              <label className="flex cursor-pointer gap-3 py-2 text-sm">
                <input
                  type="checkbox"
                  className="gn-tick mt-0.5"
                  checked={marketingOptIn}
                  onChange={(e) => setMarketingOptIn(e.target.checked)}
                />
                <span>Also email me occasional GN Labs updates and offers. (Optional)</span>
              </label>
              <p className="mt-4 text-xs text-mist-dim">
                We use this information only for what you agree to here and do
                not sell it. To unsubscribe or have it deleted, reply to any
                email from us.
              </p>
            </Pane>

            <Pane id="review" title="Check your answers" at={REVIEW_STEP} step={step} tall>
              <dl className="flex flex-col divide-y divide-border">
                {questions.map((q, i) => (
                  <ReviewRow
                    key={q.id}
                    label={q.label}
                    value={(answers[q.id] ?? []).join(", ")}
                    error={errors[q.id]}
                    onEdit={() => goTo(i, true)}
                    disabled={sending}
                  />
                ))}
                <ReviewRow
                  label="Send the plan to"
                  value={name.trim() ? `${name.trim()}, ${email.trim()}` : email.trim()}
                  error={errors.email ?? errors.consent ?? errors.name}
                  onEdit={() => goTo(EMAIL_STEP, true)}
                  disabled={sending}
                />
              </dl>
            </Pane>
          </div>

          {message && <ErrorLine message={message} className="mt-3" />}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            {step > 0 ? (
              <Button type="button" variant="outline" disabled={sending} onClick={goBack}>
                Back
              </Button>
            ) : (
              <Link
                href="/consultation"
                className="-my-3 py-3 text-sm text-mist-dim underline underline-offset-4 transition-colors hover:text-mist"
              >
                Or book a call
              </Link>
            )}
            <SendButton
              size="default"
              sending={sending}
              // "Continue" becomes "Get my free plan" in place; a double-click must not skip the review.
              onClick={(e) => e.detail > 1 && e.preventDefault()}
            >
              {step === REVIEW_STEP ? "Get my free plan" : "Continue"}
            </SendButton>
          </div>
        </form>
      )}
    </div>
  );
}

/** One step. The others wait beside it, out of sight and out of reach (see .gn-pane in globals.css). */
function Pane({
  id,
  title,
  at,
  step,
  tall = false,
  children,
}: {
  id: string;
  title: string;
  at: number;
  step: number;
  tall?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      data-at={at === step ? "now" : at < step ? "before" : "after"}
      inert={at !== step}
      className={cn("gn-pane", tall && "gn-pane-tall")}
    >
      <h2
        id={`step-${id}-title`}
        tabIndex={-1}
        className="heading-plain mb-5 text-xl leading-snug font-semibold sm:text-2xl"
      >
        {title}
      </h2>
      {children}
    </div>
  );
}

function QuestionField({
  question,
  value,
  error,
  onChange,
}: {
  question: Question;
  value: string[];
  error?: string;
  onChange: (value: string[]) => void;
}) {
  const titleId = `step-${question.id}-title`;
  const errorId = `q-${question.id}-error`;
  if (question.kind === "text") {
    return (
      <>
        <Textarea
          className="min-h-44"
          aria-labelledby={titleId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          maxLength={MAX_TEXT}
          placeholder={question.placeholder}
          value={value[0] ?? ""}
          onChange={(e) => onChange([e.target.value])}
        />
        <ErrorLine id={errorId} message={error} />
      </>
    );
  }

  const multi = question.kind === "multi";
  return (
    <fieldset aria-labelledby={titleId} aria-describedby={error ? errorId : undefined}>
      {multi && <p className="mb-3 text-sm text-mist-dim">Choose all that apply.</p>}
      <div className="flex flex-col gap-2">
        {question.options.map((option) => (
          <label key={option} className="gn-answer flex min-h-11 cursor-pointer items-center gap-3 px-4 py-2 text-sm">
            <input
              type={multi ? "checkbox" : "radio"}
              name={question.id}
              className="gn-tick"
              checked={value.includes(option)}
              onChange={() =>
                onChange(
                  !multi
                    ? [option]
                    : value.includes(option)
                      ? value.filter((v) => v !== option)
                      : [...value, option],
                )
              }
            />
            {option}
          </label>
        ))}
      </div>
      <ErrorLine id={errorId} message={error} className="min-h-9 pt-2" />
    </fieldset>
  );
}

function ReviewRow({
  label,
  value,
  error,
  onEdit,
  disabled,
}: {
  label: string;
  value: string;
  error?: string;
  onEdit: () => void;
  disabled: boolean;
}) {
  return (
    <div className="py-3 first:pt-0">
      <dt className="text-xs text-mist-dim">{label}</dt>
      <dd className="mt-1 flex items-start justify-between gap-3 text-sm">
        <span className="min-w-0 wrap-anywhere">{value}</span>
        <button
          type="button"
          onClick={onEdit}
          disabled={disabled}
          className="-my-3 -mr-3 shrink-0 cursor-pointer px-3 py-3 text-brand-text underline underline-offset-4 outline-offset-[-6px] transition-colors hover:text-mist disabled:opacity-50"
        >
          Change<span className="sr-only">: {label}</span>
        </button>
      </dd>
      {error && <ErrorLine message={error} />}
    </div>
  );
}
