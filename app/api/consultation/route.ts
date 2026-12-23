import { after } from "next/server";
import { parseFields } from "@/lib/fields";
import { formRoute } from "@/lib/form-route";

export const maxDuration = 30;

const rules = {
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
};

// It does not write to a CRM or book a calendar slot — replace with a real
// booking/CRM integration before launch if that's needed.
export const POST = formRoute(
  {
    name: "consultation",
    collection: "labs_consultations",
    parse: (body) => parseFields(body, rules),
    alert: (values) => ({
      subject: `New consultation request: ${values.company}`,
      heading: "New consultation / automation inquiry",
      rows: [
        ["Name", values.name],
        ["Company", values.company],
        ["Email", values.email],
        ["Automation goal", values.automationGoal],
        ["Budget range", values.budgetRange],
        ["Preferred date", values.preferredDate],
      ],
    }),
    messages: {
      success: "Thanks. Your consultation request has been received. We will reach out by email to confirm a time.",
    },
  },
  after,
);
