// Needs the Firestore emulator. See "Dev" in README.md.
import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { emulator } from "./test-env.ts";
import { adminDb } from "./firebase-admin.ts";
import * as first from "./submissions.ts";

// Another copy of the module shares nothing in memory, like a second server.
const second: typeof first = await import("./submissions.ts?second" as string);
const { MAX_ALERTS_PER_DAY, MAX_PER_DAY } = first;

const options = { skip: !emulator && "FIRESTORE_EMULATOR_HOST is not set" };
const NOON = Date.parse("2026-12-01T12:00:00Z");
const DAY = 24 * 60 * 60 * 1000;

/** A form with its own collection, so tests cannot affect each other. */
function form() {
  const collection = `labs_test_${randomUUID()}`;
  const docs = async (name: string) => (await adminDb().collection(name).get()).docs;
  return {
    collection,
    totals: adminDb().collection("labs_limits").doc(collection),
    save: (name: string, visitor: string = randomUUID(), now = NOON, server = first) =>
      server.saveSubmission({ collection, values: { name, skills: "" }, extra: { status: "pending" }, visitor }, now),
    stored: async () => (await docs(collection)).map((doc) => doc.data()),
    limits: async () => (await docs("labs_limits")).filter((doc) => doc.id.startsWith(collection)).map((doc) => doc.data()),
  };
}
const statuses = (results: { status: string }[]) =>
  results.reduce<Record<string, number>>((n, { status }) => ({ ...n, [status]: (n[status] ?? 0) + 1 }), {});

test("stores what was sent, and nothing that identifies the visitor", options, async () => {
  const { save, stored, limits } = form();
  const result = await save("Ana", "203.0.113.7");
  assert.ok(result.status === "saved");
  assert.deepEqual(await stored(), [
    { id: result.id, name: "Ana", status: "pending", submittedAt: "2026-12-01T12:00:00.000Z" },
  ]);
  assert.deepEqual(await limits(), [{ hits: [NOON] }]);
});

test("stores a submission sent several times at once only once", options, async () => {
  const { save, stored } = form();
  const results = await Promise.all(Array.from({ length: 5 }, () => save("Ana")));
  assert.deepEqual(statuses(results), { saved: 1, repeat: 4 });
  assert.equal((await stored()).length, 1);
});

test("holds the visitor limit when requests reach two servers at once", options, async () => {
  const { save, stored } = form();
  const results = await Promise.all(
    Array.from({ length: 8 }, (_, i) => save(`Ana ${i}`, "203.0.113.7", NOON, [first, second][i % 2])),
  );
  assert.deepEqual(statuses(results), { saved: 5, limited: 3 });
  assert.equal((await stored()).length, 5);
});

test("answers quickly when many visitors, or one address, send at the same moment", options, async () => {
  const { save } = form();
  const started = Date.now();
  const visitors = Array.from({ length: 10 }, (_, i) => save(`Visitor ${i}`));
  const sameAddress = Array.from({ length: 5 }, (_, i) => save(`Ana ${i}`, "203.0.113.7"));
  assert.deepEqual(statuses(await Promise.all([...visitors, ...sameAddress])), { saved: 15 });
  assert.ok(Date.now() - started < 1500);
});

test("stops at the daily limit, without asking the database again, until the next day", options, async () => {
  const { save, totals } = form();
  await totals.set({ date: "2026-12-01", accepted: MAX_PER_DAY - 1, alerts: 0 });
  assert.equal((await save("Ana")).status, "saved");
  assert.equal((await save("Ben")).status, "full");
  await totals.delete();
  assert.equal((await save("Ben")).status, "full");
  assert.equal((await save("Ben", undefined, NOON + DAY)).status, "saved");
});

test("counts every submission, and hands out a limited number of alerts a day", options, async () => {
  const { collection, save, totals } = form();
  const send = async (name: string, now = NOON, server = first) => {
    const { status } = await save(name, undefined, now, server);
    return server.countSubmission(collection, status === "saved", now);
  };
  const names = Array.from({ length: MAX_ALERTS_PER_DAY + 5 }, (_, i) => `Visitor ${i}`);
  const alerts = await Promise.all([...names, names[0]].map((name) => send(name)));
  assert.deepEqual(
    alerts.filter((alert) => alert !== null).sort((a, b) => a - b),
    names.slice(0, MAX_ALERTS_PER_DAY).map((_, i) => i + 1),
  );
  assert.equal(await send("Ben", NOON, second), null, "the servers share the limit");
  assert.deepEqual((await totals.get()).data(), { date: "2026-12-01", accepted: names.length + 2, alerts: 20 });
  assert.equal(await send("Ana", NOON + DAY), 1);
});
