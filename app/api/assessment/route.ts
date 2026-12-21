import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { parseLead, questions } from "@/lib/assessment";
import { allowRequest } from "@/lib/rate-limit";
import { clientIp, readJsonBody } from "@/lib/request";
import { adminDb } from "@/lib/firebase-admin";
import { renderNotificationEmail, sendTeamNotification } from "@/lib/email";

// Stores onboarding leads in the `labs_leads` Firestore collection and emails
// the team inbox. `status` starts at "new" for the team to update as they
// follow up.
export async function POST(request: Request) {
  const read = await readJsonBody(request);
  if (!("body" in read)) {
    return NextResponse.json({ success: false, message: read.message }, { status: read.status });
  }
  const { body } = read;

  if ((body as { website?: unknown } | null)?.website) {
    return NextResponse.json({ success: true });
  }

  const result = parseLead(body);
  if ("errors" in result) {
    return NextResponse.json(
      { success: false, message: "Check the highlighted answers.", errors: result.errors },
      { status: 400 },
    );
  }

  // Counted only after validation, so fixing a typo does not use up attempts.
  if (!allowRequest(`assessment:${clientIp(request)}`)) {
    return NextResponse.json(
      { success: false, message: "Too many attempts. Wait a few minutes, then try again." },
      { status: 429 },
    );
  }

  const { lead } = result;
  const id = randomUUID();
  const submittedAt = new Date().toISOString();

  try {
    await adminDb()
      .collection("labs_leads")
      .doc(id)
      .set({ id, ...lead, contactConsent: true, status: "new", source: "assessment", submittedAt });
  } catch (error) {
    console.error("[assessment] could not write to Firestore", { id }, error);
    return NextResponse.json(
      {
        success: false,
        message: "We could not save your answers right now. They are still here, so try again in a moment.",
      },
      { status: 500 },
    );
  }

  const emailed = await sendTeamNotification({
    subject: `New AI starting plan request: ${lead.answers.business}`,
    html: renderNotificationEmail("New AI starting plan request", [
      ["Email", lead.email],
      ["Name", lead.name],
      ...questions.map((q): [string, string] => [q.label, lead.answers[q.id]]),
      ["Marketing emails", lead.marketingOptIn ? "Opted in" : "Not opted in"],
      ["Submitted at", submittedAt],
    ]),
  });
  if (!emailed) console.warn("[assessment] team notification email not sent", { id });

  return NextResponse.json({ success: true });
}
