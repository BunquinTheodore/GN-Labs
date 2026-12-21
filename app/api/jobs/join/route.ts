import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { appendTalentSignup, type TalentSignup } from "@/lib/jobs";
import { parseFields } from "@/lib/fields";
import { allowRequest } from "@/lib/rate-limit";
import { clientIp, readJsonBody } from "@/lib/request";
import { renderNotificationEmail, sendTeamNotification } from "@/lib/email";

const rules = {
  name: { label: "Name", max: 120, required: "Name is required." },
  email: { label: "Email", max: 254, required: "Email is required.", email: true },
  role: { label: "Role", max: 160, required: "Role or specialty is required." },
  skills: { label: "Skills", max: 2000, multiline: true },
  linkUrl: { label: "Link", max: 500 },
};

// Persisted to Firestore (see lib/jobs.ts / lib/firebase-admin.ts) and
// emailed to the team inbox via Resend (lib/email.ts).
export async function POST(request: Request) {
  const read = await readJsonBody(request);
  if (!("body" in read)) {
    return NextResponse.json(
      { success: false, message: read.message },
      { status: read.status }
    );
  }

  const parsed = parseFields(read.body, rules);
  if ("errors" in parsed) {
    return NextResponse.json(
      { success: false, message: "Please fix the highlighted fields.", errors: parsed.errors },
      { status: 400 }
    );
  }

  // Counted only after validation, so fixing a typo does not use up attempts.
  if (!allowRequest(`jobs/join:${clientIp(request)}`)) {
    return NextResponse.json(
      { success: false, message: "Too many attempts. Wait a few minutes, then try again." },
      { status: 429 }
    );
  }
  const { values } = parsed;

  const record: TalentSignup = {
    id: randomUUID(),
    ...values,
    skills: values.skills || undefined,
    linkUrl: values.linkUrl || undefined,
    submittedAt: new Date().toISOString(),
  };

  try {
    await appendTalentSignup(record);
  } catch (error) {
    console.error(
      "[jobs/join] could not write talent signup to Firestore",
      { id: record.id, role: record.role },
      error
    );
    return NextResponse.json(
      {
        success: false,
        message:
          "We could not save your submission right now. Please try again shortly.",
      },
      { status: 500 }
    );
  }

  console.log("[jobs/join] talent signup stored", {
    id: record.id,
    submittedAt: record.submittedAt,
  });

  const emailed = await sendTeamNotification({
    subject: `New talent pool signup: ${record.name}`,
    html: renderNotificationEmail("New talent pool signup", [
      ["Name", record.name],
      ["Email", record.email],
      ["Role / specialty", record.role],
      ["Skills", record.skills],
      ["Link", record.linkUrl],
      ["Submitted at", record.submittedAt],
    ]),
  });
  if (!emailed) {
    console.warn("[jobs/join] team notification email not sent", {
      id: record.id,
    });
  }

  return NextResponse.json({
    success: true,
    message: "You're on the talent list. We'll reach out when a fitting role comes up.",
  });
}
