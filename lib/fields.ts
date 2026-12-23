// Server-side validation for the plain contact and job forms.

export type FieldRule = {
  label: string;
  max: number;
  /** Message shown when a required field is empty. Omit for optional fields. */
  required?: string;
  min?: { length: number; message: string };
  email?: boolean;
  /** Keeps line breaks. Otherwise they become spaces. */
  multiline?: boolean;
};

/**
 * Trims text and removes what nobody can see: control characters, direction
 * overrides and zero-width characters. The joiners U+200C and U+200D stay,
 * because Persian, Hindi and emoji need them.
 */
export function cleanText(value: string, multiline = false): string {
  return value
    .replace(/\r\n?/g, "\n")
    .replace(multiline ? /[^\P{Cc}\n\t]/gu : /[\p{Cc}\u2028\u2029]+/gu, multiline ? "" : " ")
    .replace(/(?![\u200c\u200d])\p{Cf}/gu, "")
    .replace(/\p{Cs}/gu, "\ufffd")
    .trim();
}

const EMAIL_RE =
  /^[^\s@.,;:<>()[\]"\\]+(\.[^\s@.,;:<>()[\]"\\]+)*@([\p{L}\p{M}\p{N}-]+\.)+(\p{L}[\p{L}\p{M}]+|xn--[a-z0-9-]+)$/iu;

/** True for one plain address, without a display name or a second address. */
export function isEmail(value: string): boolean {
  return value.length <= 254 && EMAIL_RE.test(value);
}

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
    const value = cleanText(raw, rule.multiline);

    if (value.length > rule.max) {
      errors[key] = `Keep it under ${rule.max} characters.`;
    } else if (rule.required && !value) {
      errors[key] = rule.required;
    } else if (rule.email && !isEmail(value)) {
      errors[key] = "Enter a valid email address.";
    } else if (rule.min && value.length < rule.min.length) {
      errors[key] = rule.min.message;
    }
    values[key] = value;
  }

  return Object.keys(errors).length > 0 ? { errors } : { values };
}
