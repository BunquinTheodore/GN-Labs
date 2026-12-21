import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { appendJobRequest, type JobRequest } from "@/lib/jobs";
import { parseFields } from "@/lib/fields";
import { allowRequest } from "@/lib/rate-limit";
import { clientIp, readJsonBody } from "@/lib/request";
import { renderNotificationEmail, sendTeamNotification } from "@/lib/email";

const rules = {
  title: { label: "Job title", max: 160, required: "Job title is required." },
  company: { label: "Company", max: 160, required: "Company is required." },
  contactEmail: { label: "Contact email", max: 254, required: "Contact email is required.", email: true },
  location: { label: "Location", max: 160, required: "Location is required." },
  employmentType: { label: "Employment type", max: 80, required: "Employment type is required." },
  description: {
    label: "Description",
    max: 5000,
    required: "Add a description of at least 30 characters.",
    min: { length: 30, message: "Add a description of at least 30 characters." },
    multiline: true,
  },
};

// Persisted to Firestore (see lib/jobs.ts / lib/firebase-admin.ts) and
// emailed to the team inbox via Resend (lib/email.ts) so a pending request
// doesn't sit unnoticed. Job requests land in the labs_job_requests
// collection with status "pending" and are not surfaced on /jobs until
// approved and copied into labs_jobs.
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
  if (!allowRequest(`jobs/post:${clientIp(request)}`)) {
    return NextResponse.json(
      { success: false, message: "Too many attempts. Wait a few minutes, then try again." },
      { status: 429 }
    );
  }
  const { values } = parsed;

  const record: JobRequest = {
    id: randomUUID(),
    ...values,
    status: "pending",
    submittedAt: new Date().toISOString(),
  };

  try {
    await appendJobRequest(record);
  } catch (error) {
    // Firestore write failed. Surface a plain error to the user instead of
    // pretending the submission was stored.
    console.error(
      "[jobs/post] could not write job request to Firestore",
      { id: record.id, title: record.title, company: record.company },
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

  console.log("[jobs/post] pending job request stored", {
    id: record.id,
    submittedAt: record.submittedAt,
  });

  const emailed = await sendTeamNotification({
    subject: `New job post request: ${record.title} at ${record.company}`,
    html: renderNotificationEmail("New job post request (pending approval)", [
      ["Title", record.title],
      ["Company", record.company],
      ["Contact email", record.contactEmail],
      ["Location", record.location],
      ["Employment type", record.employmentType],
      ["Description", record.description],
      ["Submitted at", record.submittedAt],
    ]),
  });
  if (!emailed) {
    console.warn("[jobs/post] team notification email not sent", {
      id: record.id,
    });
  }

  return NextResponse.json({
    success: true,
    message:
      "Thanks. Your job post request has been submitted and is pending admin approval before it goes live.",
  });
}
