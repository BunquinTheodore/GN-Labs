import { after } from "next/server";
import { parseFields } from "@/lib/fields";
import { formRoute } from "@/lib/form-route";

export const maxDuration = 30;

const rules = {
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
};

// Job requests land in the labs_job_requests collection with status "pending"
// and are not surfaced on /jobs until approved and copied into labs_jobs.
export const POST = formRoute(
  {
    name: "jobs/post",
    collection: "labs_job_requests",
    parse: (body) => parseFields(body, rules),
    extra: { status: "pending" },
    alert: (values) => ({
      subject: `New job post request: ${values.title} at ${values.company}`,
      heading: "New job post request (pending approval)",
      rows: [
        ["Title", values.title],
        ["Company", values.company],
        ["Contact email", values.contactEmail],
        ["Location", values.location],
        ["Employment type", values.employmentType],
        ["Description", values.description],
      ],
    }),
    messages: {
      success:
        "Thanks. Your job post request has been submitted and is pending admin approval before it goes live.",
    },
  },
  after,
);
