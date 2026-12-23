import { after } from "next/server";
import { parseLead, questions } from "@/lib/assessment";
import { formRoute } from "@/lib/form-route";

export const maxDuration = 30;

// `status` starts at "new" for the team to update as they follow up.
export const POST = formRoute(
  {
    name: "assessment",
    collection: "labs_leads",
    parse: (body) => {
      const result = parseLead(body);
      return "errors" in result ? result : { values: result.lead };
    },
    extra: { contactConsent: true, status: "new", source: "assessment" },
    alert: (lead) => ({
      subject: `New AI starting plan request: ${lead.answers.business}`,
      heading: "New AI starting plan request",
      rows: [
        ["Email", lead.email],
        ["Name", lead.name],
        ...questions.map((q): [string, string] => [q.label, lead.answers[q.id]]),
        ["Marketing emails", lead.marketingOptIn ? "Opted in" : "Not opted in"],
      ],
    }),
    messages: {
      invalid: "Check the highlighted answers.",
      failed: "We could not save your answers right now. They are still here, so try again in a moment.",
    },
  },
  after,
);
