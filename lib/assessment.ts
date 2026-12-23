// The onboarding questions, shared by the form (client) and the API route
// (server), so both validate against the same list.

type ChoiceQuestion = {
  id: string;
  label: string;
  kind: "single" | "multi";
  options: readonly string[];
};
type TextQuestion = {
  id: string;
  label: string;
  kind: "text";
  placeholder: string;
};

export type Question = ChoiceQuestion | TextQuestion;
export type Answers = Record<string, string[]>;

export const MAX_TEXT = 300;

export const questions: readonly Question[] = [
  {
    id: "business",
    label: "What kind of business do you run?",
    kind: "single",
    options: [
      "Cafe or restaurant",
      "Professional services",
      "Real estate or construction",
      "E-commerce or retail",
      "Agency or marketing",
      "Something else",
    ],
  },
  {
    id: "challenges",
    label: "Where does your team lose the most time?",
    kind: "multi",
    options: [
      "Answering messages and inquiries",
      "Copying data between tools",
      "Quotes, invoices and follow-ups",
      "Building reports",
      "Creating and posting content",
      "Something else",
    ],
  },
  {
    id: "tools",
    label: "Which tools does your team use every day?",
    kind: "text",
    placeholder: "e.g. Gmail, Google Sheets, Messenger, Shopify",
  },
  {
    id: "goal",
    label: "What would make this worth doing?",
    kind: "single",
    options: [
      "Hours back every week",
      "Faster replies to customers",
      "Fewer manual mistakes",
      "More leads followed up",
      "I am not sure yet",
    ],
  },
  {
    id: "timeline",
    label: "When would you want to start?",
    kind: "single",
    options: ["This month", "In 1 to 3 months", "Later this year", "Just exploring"],
  },
];

/** Returns an error message for this question's answer, or null if it is valid. */
export function answerError(question: Question, value: unknown): string | null {
  const list = Array.isArray(value) ? value : [];
  if (question.kind === "text") {
    const text = list.length === 1 && typeof list[0] === "string" ? list[0].trim() : "";
    if (!text) return "Type a short answer to continue.";
    if (text.length > MAX_TEXT) return `Keep it under ${MAX_TEXT} characters.`;
    return null;
  }
  if (list.length === 0) return "Choose an option to continue.";
  if (question.kind === "single" && list.length > 1) return "Choose one option.";
  if (new Set(list).size !== list.length || !list.every((v) => question.options.includes(v))) {
    return "Choose from the options shown.";
  }
  return null;
}

const EMAIL_RE = /^[^\s@.]+(\.[^\s@.]+)*@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.\d]{2,}$/;

export function emailError(value: unknown): string | null {
  const email = typeof value === "string" ? value.trim() : "";
  if (!email) return "Enter your email address.";
  if (email.length > 254 || !EMAIL_RE.test(email)) {
    return "Enter a valid email address, like name@company.com.";
  }
  return null;
}

/** The first step that still needs something: 0 to 4 are the questions, then email and consent, then the review. */
export function firstOpenStep(answers: Answers, email: string, consent: boolean): number {
  const open = questions.findIndex((question) => answerError(question, answers[question.id]));
  if (open !== -1) return open;
  return emailError(email) || !consent ? questions.length : questions.length + 1;
}

export type Lead = {
  email: string;
  name?: string;
  answers: Record<string, string>;
  marketingOptIn: boolean;
};

/** Validates an untrusted request body and keeps only the known fields. */
export function parseLead(
  body: unknown,
): { lead: Lead } | { errors: Record<string, string> } {
  const input = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  const raw = (typeof input.answers === "object" && input.answers !== null
    ? input.answers
    : {}) as Record<string, unknown>;
  const errors: Record<string, string> = {};
  const answers: Record<string, string> = {};

  for (const question of questions) {
    const error = answerError(question, raw[question.id]);
    if (error) errors[question.id] = error;
    else answers[question.id] = (raw[question.id] as string[]).map((v) => v.trim()).join(", ");
  }

  const badEmail = emailError(input.email);
  if (badEmail) errors.email = badEmail;
  if (input.consent !== true) errors.consent = "Tick the box so we can email you your plan.";

  const name = typeof input.name === "string" ? input.name.trim() : "";
  if (name.length > 120) errors.name = "Keep your name under 120 characters.";

  if (Object.keys(errors).length > 0) return { errors };
  return {
    lead: {
      email: (input.email as string).trim().toLowerCase(),
      name: name || undefined,
      answers,
      marketingOptIn: input.marketingOptIn === true,
    },
  };
}
