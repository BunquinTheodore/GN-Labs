"use client";

import { ErrorLine, Field, SendButton, SentPanel, useSendForm } from "@/components/form-kit";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Panel } from "@/components/panel";
import { talentRules } from "@/lib/form-rules";

export function TalentJoinForm() {
  const { status, errors, message, formProps, control, restart } = useSendForm("/api/jobs/join", talentRules);

  if (status === "sent") {
    return <SentPanel title="You're on the list" message={message} again="Add someone else" onAgain={restart} />;
  }

  return (
    <Panel as="section">
      <form {...formProps}>
        <div className="grid gap-x-5 sm:grid-cols-2">
          <Field name="name" label="Name" error={errors.name}>
            <Input autoComplete="name" {...control("name")} />
          </Field>
          <Field name="email" label="Email" error={errors.email}>
            <Input type="email" autoComplete="email" {...control("email")} />
          </Field>
        </div>

        <Field name="role" label="Role or specialty" error={errors.role}>
          <Input placeholder="e.g. Backend engineer, automation consultant" {...control("role")} />
        </Field>

        <Field name="skills" label="Skills (optional)" error={errors.skills}>
          <Textarea className="min-h-24" {...control("skills")} />
        </Field>

        <Field name="linkUrl" label="Portfolio or LinkedIn (optional)" error={errors.linkUrl}>
          <Input type="url" placeholder="https://" {...control("linkUrl")} />
        </Field>

        <ErrorLine message={message ?? undefined} className="mb-2" />
        <SendButton sending={status === "sending"} sendingLabel="Submitting">
          Join the talent list
        </SendButton>
      </form>
    </Panel>
  );
}
