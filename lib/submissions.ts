import "server-only";

import { createHmac } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { GrpcStatus } from "firebase-admin/firestore";
import { adminDb } from "./firebase-admin.ts";
import { addHit } from "./rate-limit.ts";

/** Submissions accepted per form per day (UTC), so one form cannot use up the database quota. */
export const MAX_PER_DAY = 500;
/** Alert emails per form per day (UTC), so the forms cannot use up the email quota. */
export const MAX_ALERTS_PER_DAY = 20;

export type Submission = {
  /** Firestore collection, one per form. */
  collection: string;
  /** What the visitor sent, validated. Empty optional fields are not stored. */
  values: Record<string, unknown>;
  /** Fixed fields stored with every record, such as a starting status. */
  extra?: Record<string, unknown>;
  /** Address the visitor is counted by. It is never stored. */
  visitor: string;
};

export type SaveResult =
  | { status: "saved"; id: string; submittedAt: string }
  | { status: "repeat" }
  | { status: "limited" }
  | { status: "full" };

// All servers share the counts in `labs_limits`. Each form has one document
// with the day's totals, and 4096 that its visitors are spread over. Those are
// reused, so nothing needs cleaning up, and visitors never wait on each other.
type Totals = { date: string; accepted: number; alerts: number };
const limitsRef = (name: string) => adminDb().collection("labs_limits").doc(name);
const dateOf = (now: number) => new Date(now).toISOString().slice(0, 10);

async function sharedTotals(read: Promise<FirebaseFirestore.DocumentSnapshot>, date: string): Promise<Totals> {
  const stored = (await read).data() as Totals | undefined;
  return stored?.date === date ? stored : { date, accepted: 0, alerts: 0 };
}

// The same totals as this server knows them, so a full form needs no database
// call. `waiting` is what it accepted but has not added to the shared ones yet.
const known = new Map<string, Totals & { waiting: number }>();

function knownTotals(collection: string, date: string) {
  let totals = known.get(collection);
  if (totals?.date !== date) known.set(collection, (totals = { date, accepted: 0, alerts: 0, waiting: 0 }));
  return totals;
}

/** Rejects when Firestore takes too long to answer. The work itself goes on. */
export async function inTime<T>(work: Promise<T>, ms: number): Promise<T> {
  const late = Symbol();
  const result = await Promise.race([work, delay(ms, late, { ref: false })]);
  if (result === late) throw new Error(`no answer from Firestore in ${ms} ms`);
  return result as T;
}

/** Writes a batch. False when it was refused because a document has changed since it was read. */
async function commit(batch: FirebaseFirestore.WriteBatch): Promise<boolean> {
  try {
    await batch.commit();
    return true;
  } catch (error) {
    const { code } = error as { code?: GrpcStatus };
    if (code === GrpcStatus.ALREADY_EXISTS || code === GrpcStatus.FAILED_PRECONDITION) return false;
    throw error;
  }
}

/**
 * Stores a submission once, within the limits. The record and the visitor's
 * count are written together, so requests that arrive together count too.
 */
export async function saveSubmission(submission: Submission, now = Date.now()): Promise<SaveResult> {
  const { collection, values, extra, visitor } = submission;
  const date = dateOf(now);

  const totals = knownTotals(collection, date);
  if (totals.accepted >= MAX_PER_DAY) return { status: "full" };
  const shared = await sharedTotals(limitsRef(collection).get(), date);
  totals.accepted = Math.max(totals.accepted, shared.accepted + totals.waiting);
  if (totals.accepted >= MAX_PER_DAY) return { status: "full" };

  // Keyed, so neither the record id nor the count can be traced to a person.
  const digest = (...content: string[]) =>
    createHmac("sha256", process.env.FIREBASE_ADMIN_PRIVATE_KEY!).update(JSON.stringify(content)).digest("hex");
  // The same answers sent twice in a day get the same id.
  const id = digest(collection, date, JSON.stringify(values)).slice(0, 32);
  const recordRef = adminDb().collection(collection).doc(id);
  const visitsRef = limitsRef(`${collection}-${digest(collection, visitor).slice(0, 3)}`);

  const submittedAt = new Date(now).toISOString();
  const filled = Object.entries(values).filter(([, value]) => value !== undefined && value !== "");
  const record = { id, ...Object.fromEntries(filled), ...extra, submittedAt };

  // Not a transaction, because its locks make requests that arrive together
  // wait. When another one got in between, this starts again from the new
  // count. Five visits in, the rest are over the limit, so ten tries are plenty.
  for (let attempt = 0; attempt < 10; attempt++) {
    const [stored, visits] = await adminDb().getAll(recordRef, visitsRef);
    const hits = addHit(visits.get("hits") ?? [], now);
    if (!hits) return { status: "limited" };

    const batch = adminDb().batch();
    if (visits.exists) batch.update(visitsRef, { hits }, { lastUpdateTime: visits.updateTime });
    else batch.create(visitsRef, { hits });
    if (!stored.exists) batch.create(recordRef, record);
    if (!(await commit(batch))) continue;

    totals.accepted++;
    totals.waiting++;
    return stored.exists ? { status: "repeat" } : { status: "saved", id, submittedAt };
  }
  throw new Error("other submissions kept getting in between");
}

// Updates of the shared totals run one at a time on each server, and each adds
// everything that is waiting, so a flood needs only a few of them.
let queue: Promise<unknown> = Promise.resolve();

/**
 * Brings the shared totals up to date. Run it for each accepted submission,
 * after the visitor has their answer. Returns the number of the alert email to
 * send, or null for a repeat or once today's alerts are used up.
 */
export function countSubmission(collection: string, isNew: boolean, now = Date.now()): Promise<number | null> {
  const turn = queue.then(() => inTime(updateTotals(collection, isNew, dateOf(now)), 10_000));
  queue = turn.catch(() => {});
  return turn;
}

async function updateTotals(collection: string, isNew: boolean, date: string): Promise<number | null> {
  const totals = knownTotals(collection, date);
  if (!totals.waiting && !(isNew && totals.alerts < MAX_ALERTS_PER_DAY)) return null;

  const { added, alert, shared } = await adminDb().runTransaction(async (tx) => {
    const added = totals.waiting;
    const { accepted, alerts } = await sharedTotals(tx.get(limitsRef(collection)), date);
    const alert = isNew && alerts < MAX_ALERTS_PER_DAY ? alerts + 1 : null;
    const shared: Totals = { date, accepted: accepted + added, alerts: alert ?? alerts };
    tx.set(limitsRef(collection), shared);
    return { added, alert, shared };
  });
  totals.waiting -= added;
  totals.alerts = shared.alerts;
  return alert;
}
