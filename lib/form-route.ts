import "server-only";

import { renderNotificationEmail, sendTeamNotification } from "./email.ts";
import { allowRequest } from "./rate-limit.ts";
import { clientIp, isCrossSite, readJsonBody } from "./request.ts";
import { MAX_ALERTS_PER_DAY, countSubmission, inTime, saveSubmission } from "./submissions.ts";

const MESSAGES = {
  invalid: "Please fix the highlighted fields.",
  failed: "We could not save your submission right now. Please try again shortly.",
  limited: "Too many attempts. Wait a few minutes, then try again.",
};

export type Form<V extends Record<string, unknown>> = {
  /** Used in logs. */
  name: string;
  collection: string;
  parse: (body: unknown) => { values: V } | { errors: Partial<Record<string, string>> };
  extra?: Record<string, unknown>;
  /** The email that tells the team inbox about a new submission. */
  alert: (values: V) => { subject: string; heading: string; rows: [label: string, value: string | undefined][] };
  messages?: Partial<typeof MESSAGES> & { success?: string };
};

/**
 * Builds the POST handler for one public form: checks the request, stores it
 * in Firestore, then emails the team inbox. `after` is the one from
 * next/server, passed in so tests can run without Next.js.
 */
export function formRoute<V extends Record<string, unknown>>(
  form: Form<V>,
  after: (task: () => Promise<void>) => void,
  deadlineMs = 8_000,
) {
  const messages = { ...MESSAGES, ...form.messages };
  const reply = (status: number, message?: string, errors?: Partial<Record<string, string>>) =>
    Response.json({ success: status === 200, message, errors }, { status });

  return async function POST(request: Request): Promise<Response> {
    if (isCrossSite(request)) return reply(403, "Please use the form on the GN Labs site.");
    const read = await readJsonBody(request);
    if (!("body" in read)) return reply(read.status, read.message);

    // People never see this field, so only automated senders fill it in.
    if ((read.body as { website?: unknown } | null)?.website) return reply(200, messages.success);

    const parsed = form.parse(read.body);
    if ("errors" in parsed) return reply(400, messages.invalid, parsed.errors);
    const { values } = parsed;

    // Counted only after validation, so fixing a typo does not use up attempts.
    const visitor = clientIp(request);
    if (!allowRequest(`${form.name}:${visitor}`)) return reply(429, messages.limited);

    const saving = saveSubmission({ collection: form.collection, values, extra: form.extra, visitor });

    // Runs once the visitor has their answer, so a slow email provider never
    // keeps them waiting and a save that finishes late still alerts the team.
    after(async () => {
      try {
        const result = await saving;
        if (result.status === "limited") return;
        if (result.status === "full") return console.error(`[${form.name}] daily limit reached, submission refused`);
        if (result.status === "saved") console.log(`[${form.name}] submission saved`, { id: result.id });

        const alert = await countSubmission(form.collection, result.status === "saved");
        if (result.status === "repeat" || alert === null) return;

        const { id, submittedAt } = result;
        const { subject, heading, rows } = form.alert(values);
        const note =
          "Sent by the public form on the GN Labs site. Check any link before you open it." +
          (alert === MAX_ALERTS_PER_DAY
            ? ` This is the last alert for this form today. More submissions are still saved in Firestore, in ${form.collection}.`
            : "");
        const html = renderNotificationEmail(heading, [...rows, ["Submitted at", submittedAt]], note);
        if (!(await sendTeamNotification({ subject, html }))) {
          console.warn(`[${form.name}] team notification email not sent`, { id });
        }
      } catch (error) {
        console.error(`[${form.name}] submission or alert failed`, error);
      }
    });

    try {
      const { status } = await inTime(saving, deadlineMs);
      if (status === "saved" || status === "repeat") return reply(200, messages.success);
      if (status === "limited") return reply(429, messages.limited);
    } catch (error) {
      console.error(`[${form.name}] submission not saved in time`, error);
    }
    return reply(500, messages.failed);
  };
}
