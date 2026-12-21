import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import {
  appendConsultationRequest,
  type ConsultationRequest,
} from "@/lib/jobs";
import { parseFields } from "@/lib/fields";
import { allowRequest } from "@/lib/rate-limit";
import { clientIp, readJsonBody } from "@/lib/request";
import { renderNotificationEmail, sendTeamNotification } from "@/lib/email";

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

// This route persists submissions to Firestore (see lib/jobs.ts /
// lib/firebase-admin.ts) and emails the team inbox via Resend (lib/email.ts)
// so a submission is not only findable in the database. It does not write
// to a CRM or book a calendar slot — replace with a real booking/CRM
// integration before launch if that's needed.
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
  if (!allowRequest(`consultation:${clientIp(request)}`)) {
    return NextResponse.json(
      { success: false, message: "Too many attempts. Wait a few minutes, then try again." },
      { status: 429 }
    );
  }
  const { values } = parsed;

  const record: ConsultationRequest = {
    id: randomUUID(),
    ...values,
    budgetRange: values.budgetRange || undefined,
    preferredDate: values.preferredDate || undefined,
    submittedAt: new Date().toISOString(),
  };

  try {
    await appendConsultationRequest(record);
  } catch (error) {
    console.error(
      "[consultation] could not write to Firestore",
      { id: record.id },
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

  console.log("[consultation] submission received", {
    id: record.id,
    at: record.submittedAt,
    hasBudgetRange: Boolean(record.budgetRange),
    hasPreferredDate: Boolean(record.preferredDate),
    automationGoalLength: record.automationGoal.length,
  });

  const emailed = await sendTeamNotification({
    subject: `New consultation request: ${record.company}`,
    html: renderNotificationEmail("New consultation / automation inquiry", [
      ["Name", record.name],
      ["Company", record.company],
      ["Email", record.email],
      ["Automation goal", record.automationGoal],
      ["Budget range", record.budgetRange],
      ["Preferred date", record.preferredDate],
      ["Submitted at", record.submittedAt],
    ]),
  });
  if (!emailed) {
    console.warn("[consultation] team notification email not sent", {
      id: record.id,
    });
  }

  return NextResponse.json({
    success: true,
    message:
      "Thanks. Your consultation request has been received. We will reach out by email to confirm a time.",
  });
}
