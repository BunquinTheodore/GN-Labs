"use client";

import { ErrorLine, Field, SendButton, SentPanel, useSendForm } from "@/components/form-kit";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Panel } from "@/components/panel";
import { jobRules } from "@/lib/form-rules";

export function JobPostForm() {
  const { status, errors, message, formProps, control, restart } = useSendForm("/api/jobs/post", jobRules);

  if (status === "sent") {
    return <SentPanel title="Request submitted" message={message} again="Submit another job" onAgain={restart} />;
  }

  return (
    <Panel as="section">
      <form {...formProps}>
        <div className="grid gap-x-5 sm:grid-cols-2">
          <Field name="title" label="Job title" error={errors.title}>
            <Input {...control("title")} />
          </Field>
          <Field name="company" label="Company" error={errors.company}>
            <Input autoComplete="organization" {...control("company")} />
          </Field>
        </div>

        <Field name="contactEmail" label="Contact email" error={errors.contactEmail}>
          <Input type="email" autoComplete="email" {...control("contactEmail")} />
        </Field>

        <div className="grid gap-x-5 sm:grid-cols-2">
          <Field name="location" label="Location" error={errors.location}>
            <Input placeholder="Remote, or a city" {...control("location")} />
          </Field>
          <Field name="employmentType" label="Employment type" error={errors.employmentType}>
            <Input placeholder="Full-time, contract, etc." {...control("employmentType")} />
          </Field>
        </div>

        <Field name="description" label="Description" error={errors.description}>
          <Textarea
            className="min-h-40"
            placeholder="Responsibilities, requirements, and how to apply"
            {...control("description")}
          />
        </Field>

        <p className="mt-1 text-sm text-mist-dim">
          Submissions are reviewed by the GN Labs team and require admin
          approval before they appear on the job board.
        </p>

        <ErrorLine message={message ?? undefined} className="mb-2" />
        <SendButton sending={status === "sending"} sendingLabel="Submitting">
          Submit for review
        </SendButton>
      </form>
    </Panel>
  );
}
