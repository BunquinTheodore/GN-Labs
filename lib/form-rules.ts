import type { FieldRule } from "./fields";

// What the consultation, talent and job forms check in the browser before anything is sent, so a missing answer is
// caught at once. The API routes check everything again and have the last word: keep the limits and the wording here
// the same as the `rules` in app/api/**/route.ts.

export const consultationRules = {
  name: { label: "Name", max: 120, required: "Name is required." },
  company: { label: "Company", max: 160, required: "Company is required." },
  email: { label: "Email", max: 254, required: "Email is required.", email: true },
  automationGoal: {
    label: "This answer",
    max: 5000,
    required: "Tell us what you want to automate or integrate.",
    multiline: true,
  },
  budgetRange: { label: "Budget range", max: 40 },
  preferredDate: { label: "Preferred date", max: 40 },
} satisfies Record<string, FieldRule>;

export const talentRules = {
  name: { label: "Name", max: 120, required: "Name is required." },
  email: { label: "Email", max: 254, required: "Email is required.", email: true },
  role: { label: "Role", max: 160, required: "Role or specialty is required." },
  skills: { label: "Skills", max: 2000, multiline: true },
  linkUrl: { label: "Link", max: 500 },
} satisfies Record<string, FieldRule>;

export const jobRules = {
  title: { label: "Job title", max: 160, required: "Job title is required." },
  company: { label: "Company", max: 160, required: "Company is required." },
  contactEmail: { label: "Contact email", max: 254, required: "Contact email is required.", email: true },
  location: { label: "Location", max: 160, required: "Location is required." },
  employmentType: { label: "Employment type", max: 80, required: "Employment type is required." },
  description: {
    label: "Description",
    max: 5000,
    required: "Add a description of at least 30 characters.",
    min: { length: 30, message: "Add a description of at least 30 characters." },
    multiline: true,
  },
} satisfies Record<string, FieldRule>;
