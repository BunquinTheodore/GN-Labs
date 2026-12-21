// Server-side validation for the plain contact and job forms.

export type FieldRule = {
  label: string;
  max: number;
  /** Message shown when a required field is empty. Omit for optional fields. */
  required?: string;
  min?: { length: number; message: string };
  email?: boolean;
  /** Keeps line breaks. Otherwise control characters become spaces. */
  multiline?: boolean;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CONTROL_CHARS = /[\u0000-\u001f\u007f\u2028\u2029]+/g;

/** Validates an untrusted request body and keeps only the fields in `rules`. */
export function parseFields<K extends string>(
  body: unknown,
  rules: Record<K, FieldRule>,
): { values: Record<K, string> } | { errors: Partial<Record<K, string>> } {
  const input = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  const values = {} as Record<K, string>;
  const errors: Partial<Record<K, string>> = {};

  for (const [key, rule] of Object.entries(rules) as [K, FieldRule][]) {
    const raw = input[key] ?? "";
    if (typeof raw !== "string") {
      errors[key] = `${rule.label} must be text.`;
      continue;
    }
    const value = (rule.multiline ? raw : raw.replace(CONTROL_CHARS, " ")).trim();

    if (value.length > rule.max) {
      errors[key] = `Keep it under ${rule.max} characters.`;
    } else if (rule.required && !value) {
      errors[key] = rule.required;
    } else if (rule.email && !EMAIL_RE.test(value)) {
      errors[key] = "Enter a valid email address.";
    } else if (rule.min && value.length < rule.min.length) {
      errors[key] = rule.min.message;
    }
    values[key] = value;
  }

  return Object.keys(errors).length > 0 ? { errors } : { values };
}
