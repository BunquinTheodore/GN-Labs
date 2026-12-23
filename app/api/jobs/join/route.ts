import { after } from "next/server";
import { parseFields } from "@/lib/fields";
import { formRoute } from "@/lib/form-route";

export const maxDuration = 30;

const rules = {
  name: { label: "Name", max: 120, required: "Name is required." },
  email: { label: "Email", max: 254, required: "Email is required.", email: true },
  role: { label: "Role", max: 160, required: "Role or specialty is required." },
  skills: { label: "Skills", max: 2000, multiline: true },
  linkUrl: { label: "Link", max: 500 },
};

export const POST = formRoute(
  {
    name: "jobs/join",
    collection: "labs_talent",
    parse: (body) => parseFields(body, rules),
    alert: (values) => ({
      subject: `New talent pool signup: ${values.name}`,
      heading: "New talent pool signup",
      rows: [
        ["Name", values.name],
        ["Email", values.email],
        ["Role / specialty", values.role],
        ["Skills", values.skills],
        ["Link", values.linkUrl],
      ],
    }),
    messages: { success: "You're on the talent list. We'll reach out when a fitting role comes up." },
  },
  after,
);
