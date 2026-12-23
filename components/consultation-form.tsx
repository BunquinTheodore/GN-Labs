"use client";

import { ErrorLine, Field, SendButton, SentPanel, useSendForm } from "@/components/form-kit";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Panel } from "@/components/panel";
import { consultationRules } from "@/lib/form-rules";

const budgetRanges = [
  { value: "under-5k", label: "Under $5,000" },
  { value: "5k-15k", label: "$5,000 to $15,000" },
  { value: "15k-50k", label: "$15,000 to $50,000" },
  { value: "50k-plus", label: "$50,000+" },
  { value: "not-sure", label: "Not sure yet" },
];

export function ConsultationForm() {
  const { status, errors, message, formProps, control, restart } = useSendForm("/api/consultation", consultationRules);

  if (status === "sent") {
    return (
      <SentPanel title="Request received" message={message} again="Submit another request" onAgain={restart} />
    );
  }

  return (
    <Panel as="section">
      <form {...formProps}>
        <div className="grid gap-x-5 sm:grid-cols-2">
          <Field name="name" label="Name" error={errors.name}>
            <Input autoComplete="name" {...control("name")} />
          </Field>
          <Field name="company" label="Company" error={errors.company}>
            <Input autoComplete="organization" {...control("company")} />
          </Field>
        </div>

        <Field name="email" label="Email" error={errors.email}>
          <Input type="email" autoComplete="email" {...control("email")} />
        </Field>

        <Field name="automationGoal" label="What do you want to automate or integrate?" error={errors.automationGoal}>
          <Textarea
            className="min-h-36"
            placeholder="e.g. Route inbound support emails to the right team and draft a first response"
            {...control("automationGoal")}
          />
        </Field>

        <div className="grid gap-x-5 sm:grid-cols-2">
          <Field name="budgetRange" label="Budget range (optional)">
            <Select name="budgetRange" items={budgetRanges}>
              <SelectTrigger id="budgetRange" className="w-full">
                <SelectValue placeholder="Select a range" />
              </SelectTrigger>
              {/* Opens outside this band, so it has to be told the band's colours. */}
              <SelectContent alignItemWithTrigger={false} className="theme-light">
                {budgetRanges.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field name="preferredDate" label="Preferred date (optional)">
            <Input type="date" {...control("preferredDate")} />
          </Field>
        </div>

        <ErrorLine message={message ?? undefined} className="mb-2" />
        <SendButton sending={status === "sending"}>Book a Consultation</SendButton>
      </form>
    </Panel>
  );
}
