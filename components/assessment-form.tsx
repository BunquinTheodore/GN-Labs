"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/deck/primitives";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  MAX_TEXT,
  answerError,
  emailError,
  questions,
  type Answers,
  type Question,
} from "@/lib/assessment";
import { cn } from "@/lib/utils";

// Steps: one per question, then email, then review.
const EMAIL_STEP = questions.length;
const REVIEW_STEP = questions.length + 1;
const TOTAL = questions.length + 2;

export function AssessmentForm() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [consent, setConsent] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  // True after "Change" on the review screen: Continue returns to the review.
  const [editing, setEditing] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // Move focus to the new step's heading, but never on first render.
  useEffect(() => {
    if (moved.current) headingRef.current?.focus();
  }, [step, status]);

  function go(next: number) {
    moved.current = true;
    setErrors({});
    setMessage(null);
    setStep(next);
  }

  function validateStep(): Record<string, string> {
    if (step < EMAIL_STEP) {
      const error = answerError(questions[step], answers[questions[step].id]);
      return error ? { [questions[step].id]: error } : {};
    }
    const found: Record<string, string> = {};
    const badEmail = emailError(email);
    if (badEmail) found.email = badEmail;
    if (!consent) found.consent = "Tick the box so we can email you your plan.";
    return found;
  }

  async function submit() {
    setStatus("submitting");
    setMessage(null);
    try {
      const res = await fetch("/api/assessment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers, email, name, consent, marketingOptIn, website }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        moved.current = true;
        setStatus("success");
        return;
      }
      setErrors(json.errors ?? {});
      setMessage(json.message ?? "Something went wrong. Try again.");
    } catch {
      setMessage("Could not reach the server. Check your connection and try again.");
    }
    setStatus("idle");
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (status === "submitting") return;
    if (step === REVIEW_STEP) return void submit();
    const found = validateStep();
    if (Object.keys(found).length > 0) return setErrors(found);
    go(editing ? REVIEW_STEP : step + 1);
    setEditing(false);
  }

  function edit(target: number) {
    setEditing(true);
    go(target);
  }

  const card = "gn-frame theme-dark scroll-mt-20 p-6 sm:p-8";

  if (status === "success") {
    return (
      <div id="assessment" className={cn(card, "flex flex-col items-start gap-4")} role="status">
        <CheckCircle2 className="size-10 text-brand-text" aria-hidden="true" />
        <h2 ref={headingRef} tabIndex={-1} className="text-2xl outline-none">
          Your answers are in
        </h2>
        <p>
          We will write your AI starting plan and send it to{" "}
          <strong className="break-all">{email.trim()}</strong>. Look for an
          email from the GN Labs team, and check spam if you do not see it.
        </p>
        <p className="text-mist-dim">Want to talk it through sooner?</p>
        <ButtonLink href="/consultation">Book a consultation</ButtonLink>
      </div>
    );
  }

  const question = step < EMAIL_STEP ? questions[step] : null;
  const title =
    question?.label ?? (step === EMAIL_STEP ? "Where should we send your plan?" : "Check your answers");

  return (
    <form id="assessment" noValidate onSubmit={handleSubmit} className={card}>
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-semibold text-brand-text">Free AI starting plan</span>
        <span className="text-mist-dim" aria-live="polite">
          Step {step + 1} of {TOTAL}
        </span>
      </div>
      <div aria-hidden="true" className="mt-3 flex gap-1">
        {Array.from({ length: TOTAL }, (_, i) => (
          <span key={i} className="h-1 flex-1 overflow-hidden bg-mist/15">
            <span
              className={cn(
                "block h-full origin-left bg-lime transition-transform duration-500 ease-out",
                i <= step ? "scale-x-100" : "scale-x-0",
              )}
            />
          </span>
        ))}
      </div>

      <h2
        ref={headingRef}
        tabIndex={-1}
        id="assessment-step-title"
        className="heading-plain mt-7 text-xl leading-snug font-semibold outline-none sm:text-2xl"
      >
        {title}
      </h2>

      <div key={step} className="gn-step mt-5">
        {question && (
          <QuestionField
            question={question}
            value={answers[question.id] ?? []}
            error={errors[question.id]}
            onChange={(value) => {
              setAnswers({ ...answers, [question.id]: value });
              setErrors({});
            }}
          />
        )}

        {step === EMAIL_STEP && (
          <div className="flex flex-col gap-5">
            <p className="text-sm text-mist-dim">
              A person on our team reads your answers and emails the plan to
              this address, so we need one you check.
            </p>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="lead-email">Business email</Label>
              <Input
                id="lead-email"
                type="email"
                autoComplete="email"
                maxLength={254}
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "lead-email-error" : undefined}
              />
              <FieldError id="lead-email-error" message={errors.email} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="lead-name">Your name (optional)</Label>
              <Input
                id="lead-name"
                autoComplete="name"
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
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
            <div>
              <label className="flex gap-3 text-sm">
                <input
                  type="checkbox"
                  className="mt-0.5 size-5 shrink-0 accent-[var(--lime)]"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  aria-invalid={Boolean(errors.consent)}
                  aria-describedby={errors.consent ? "lead-consent-error" : undefined}
                />
                <span>
                  I agree that GN Labs may store my answers and email address,
                  and email me about my starting plan. (Required)
                </span>
              </label>
              <FieldError id="lead-consent-error" message={errors.consent} className="mt-1.5" />
            </div>
            <label className="flex gap-3 text-sm">
              <input
                type="checkbox"
                className="mt-0.5 size-5 shrink-0 accent-[var(--lime)]"
                checked={marketingOptIn}
                onChange={(e) => setMarketingOptIn(e.target.checked)}
              />
              <span>Also email me occasional GN Labs updates and offers. (Optional)</span>
            </label>
            <p className="text-xs text-mist-dim">
              We use this information only for what you agree to here and do
              not sell it. To unsubscribe or have it deleted, reply to any
              email from us.
            </p>
          </div>
        )}

        {step === REVIEW_STEP && (
          <dl className="flex flex-col divide-y divide-border">
            {questions.map((q, i) => (
              <ReviewRow
                key={q.id}
                label={q.label}
                value={(answers[q.id] ?? []).join(", ")}
                error={errors[q.id]}
                onEdit={() => edit(i)}
                disabled={status === "submitting"}
              />
            ))}
            <ReviewRow
              label="Send the plan to"
              value={name.trim() ? `${name.trim()}, ${email.trim()}` : email.trim()}
              error={errors.email ?? errors.consent ?? errors.name}
              onEdit={() => edit(EMAIL_STEP)}
              disabled={status === "submitting"}
            />
          </dl>
        )}
      </div>

      {message && (
        <p role="alert" className="mt-5 flex gap-2 text-sm text-destructive">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {message}
        </p>
      )}

      <div className="mt-7 flex items-center justify-between gap-3">
        {step > 0 ? (
          <Button
            type="button"
            variant="outline"
            disabled={status === "submitting"}
            onClick={() => {
              setEditing(false);
              go(step - 1);
            }}
          >
            Back
          </Button>
        ) : (
          <Link href="/consultation" className="text-sm text-mist-dim underline underline-offset-4">
            Or book a call
          </Link>
        )}
        <Button
          type="submit"
          disabled={status === "submitting"}
          // "Continue" becomes "Get my free plan" in place; a double-click must not skip the review.
          onClick={(e) => e.detail > 1 && e.preventDefault()}
        >
          {status === "submitting" && <Loader2 className="animate-spin" aria-hidden="true" />}
          {status === "submitting" ? "Sending" : step === REVIEW_STEP ? "Get my free plan" : "Continue"}
        </Button>
      </div>
    </form>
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
  const errorId = `q-${question.id}-error`;
  if (question.kind === "text") {
    return (
      <div className="flex flex-col gap-2">
        <Textarea
          aria-labelledby="assessment-step-title"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          rows={3}
          maxLength={MAX_TEXT}
          placeholder={question.placeholder}
          value={value[0] ?? ""}
          onChange={(e) => onChange([e.target.value])}
        />
        <FieldError id={errorId} message={error} />
      </div>
    );
  }

  const multi = question.kind === "multi";
  return (
    <fieldset aria-labelledby="assessment-step-title" aria-describedby={error ? errorId : undefined}>
      {multi && <p className="mb-3 text-sm text-mist-dim">Choose all that apply.</p>}
      <div className="flex flex-col gap-2">
        {question.options.map((option) => (
          <label
            key={option}
            className="flex min-h-11 cursor-pointer items-center gap-3 border border-border px-4 py-2 text-sm transition-[border-color,background-color,scale] duration-200 hover:border-lime hover:bg-lime/5 active:scale-[0.99] has-checked:border-lime has-checked:bg-lime/10"
          >
            <input
              type={multi ? "checkbox" : "radio"}
              name={question.id}
              className="size-4 shrink-0 accent-[var(--lime)]"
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
      <FieldError id={errorId} message={error} className="mt-2" />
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
        <span className="min-w-0 break-words">{value || "Not answered"}</span>
        <button
          type="button"
          onClick={onEdit}
          disabled={disabled}
          className="shrink-0 text-brand-text underline underline-offset-4 disabled:opacity-50"
        >
          Change<span className="sr-only">: {label}</span>
        </button>
      </dd>
      {error && <FieldError message={error} className="mt-1" />}
    </div>
  );
}

function FieldError({ id, message, className }: { id?: string; message?: string; className?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className={cn("flex items-center gap-1.5 text-sm text-destructive", className)}>
      <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}
