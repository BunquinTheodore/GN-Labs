"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode, type SyntheticEvent } from "react";
import { flushSync } from "react-dom";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { Panel } from "@/components/panel";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { parseFields, type FieldRule } from "@/lib/fields";
import { cn } from "@/lib/utils";

/*
  What the forms on this site share. An error sits in its own line under the field, takes no room from the
  rest of the form, and goes as soon as the answer is right. The cursor lands in the first field that needs it.
*/

type Errors = Record<string, string | undefined>;

/** Checks, sends and reports for the plain forms (consultation, talent list, job post). */
export function useSendForm(url: string, rules: Record<string, FieldRule>) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const read = (form: HTMLFormElement) => parseFields(Object.fromEntries(new FormData(form)), rules);

  function refuse(form: HTMLFormElement, found: Errors, text: string | null = null) {
    // Drawn before the cursor moves, so a screen reader reads the field together with its error.
    flushSync(() => {
      setStatus("idle");
      setErrors(found);
      setMessage(text);
    });
    form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const parsed = read(form);
    if ("errors" in parsed) return refuse(form, parsed.errors);

    setStatus("sending");
    setErrors({});
    setMessage(null);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.values),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        return refuse(form, json.errors ?? {}, json.message ?? "Something went wrong. Please try again.");
      }
      setMessage(json.message);
      setStatus("sent");
    } catch {
      refuse(form, {}, "Could not reach the server. Please try again.");
    }
  }

  // Leaving a field checks it, unless it is still empty: that can wait for the button. Typing only takes errors away.
  function recheck(event: SyntheticEvent<HTMLFormElement>) {
    const { name, value } = event.target as HTMLInputElement;
    const leaving = event.type === "blur";
    if (!rules[name] || (!errors[name] && !(leaving && value.trim()))) return;
    const parsed = read(event.currentTarget);
    const found = "errors" in parsed ? parsed.errors[name] : undefined;
    if (leaving || found !== errors[name]) setErrors({ ...errors, [name]: leaving ? found : undefined });
  }

  function restart() {
    flushSync(() => {
      setStatus("idle");
      setMessage(null);
    });
    formRef.current?.querySelector<HTMLElement>("input, textarea")?.focus();
  }

  return {
    status,
    errors,
    /** An error of the whole form, or the answer after sending. */
    message: Object.values(errors).some(Boolean) ? null : message,
    formProps: { ref: formRef, noValidate: true, onSubmit, onInput: recheck, onBlur: recheck },
    restart,
    /** Spread on the control of a <Field>. */
    control: (name: string) => ({
      id: name,
      name,
      maxLength: rules[name].max,
      required: Boolean(rules[name].required),
      "aria-invalid": Boolean(errors[name]),
      "aria-describedby": errors[name] ? `${name}-error` : undefined,
    }),
  };
}

/** Label, control and the line its error is written in. */
export function Field({
  name,
  label,
  error,
  children,
}: {
  name: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <Label htmlFor={name} className="mb-1.5">
        {label}
      </Label>
      {children}
      <ErrorLine id={`${name}-error`} message={error} />
    </div>
  );
}

/** Keeps a line free for the error, so nothing below moves when it appears. */
export function ErrorLine({ id, message, className }: { id?: string; message?: string; className?: string }) {
  return (
    <div className={cn("min-h-8 pt-1 pb-2", className)}>
      {message && (
        <p id={id} role="alert" className="flex gap-1.5 text-sm leading-5 text-destructive">
          <AlertCircle className="mt-0.75 size-3.5 shrink-0" aria-hidden="true" />
          {message}
        </p>
      )}
    </div>
  );
}

/** Submit button. While sending it keeps its size, its colour and the focus, and a line runs along it. */
export function SendButton({
  sending,
  children,
  sendingLabel = "Sending",
  size = "lg",
  onClick,
}: {
  sending: boolean;
  children: ReactNode;
  sendingLabel?: string;
  size?: "default" | "lg";
  onClick?: (event: React.MouseEvent) => void;
}) {
  return (
    <>
      <Button
        type="submit"
        size={size}
        disabled={sending}
        focusableWhenDisabled
        onClick={onClick}
        className={cn("w-fit aria-disabled:cursor-progress", sending && "gn-sending")}
      >
        <span className="grid place-items-center *:[grid-area:1/1]">
          <span className={cn(sending && "invisible")}>{children}</span>
          <span className={cn(!sending && "invisible")}>{sendingLabel}</span>
        </span>
      </Button>
      <span role="status" className="sr-only">
        {sending && sendingLabel}
      </span>
    </>
  );
}

/** Replaces a form once it is sent, and takes the focus so nobody is left at the bottom of an empty page. */
export function SentPanel({
  title,
  message,
  again,
  onAgain,
}: {
  title: string;
  message: string | null;
  again: string;
  onAgain: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  return (
    <Panel className="flex flex-col items-center gap-3 py-12 text-center">
      <CheckCircle2 className="gn-drawn size-10 text-brand-text" aria-hidden="true" />
      <h2 ref={heading} tabIndex={-1} aria-describedby="sent-message" className="scroll-mt-32 text-3xl">
        {title}
      </h2>
      <p id="sent-message" className="max-w-md text-sm text-mist-dim">
        {message}
      </p>
      <Button variant="outline" onClick={onAgain} className="mt-2">
        {again}
      </Button>
    </Panel>
  );
}
