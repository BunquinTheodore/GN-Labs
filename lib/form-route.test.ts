import { beforeEach, mock, test } from "node:test";
import assert from "node:assert/strict";
import { createServer, type AddressInfo } from "node:net";
import "./test-env.ts";

// A database that accepts connections and never answers.
const silent = createServer(() => {});
await new Promise<void>((resolve) => silent.listen(0, "127.0.0.1", resolve));
process.env.FIRESTORE_EMULATOR_HOST = `127.0.0.1:${(silent.address() as AddressInfo).port}`;

const { formRoute } = await import("./form-route.ts");
const { parseFields } = await import("./fields.ts");

const rules = { name: { label: "Name", max: 120, required: "Name is required." } };
const route = formRoute(
  {
    name: "test",
    collection: "labs_test",
    parse: (body) => parseFields(body, rules),
    alert: () => ({ subject: "New", heading: "New", rows: [] }),
    messages: { success: "Thanks." },
  },
  () => {},
  100,
);

let ip = 0;
beforeEach(() => void ip++);
const send = async (body: unknown, headers: Record<string, string> = {}) => {
  const response = await route(
    new Request("https://labs.example/api/test", {
      method: "POST",
      headers: { "content-type": "application/json", host: "labs.example", "x-real-ip": `192.0.2.${ip}`, ...headers },
      body: JSON.stringify(body),
    }),
  );
  return { status: response.status, body: await response.json() };
};

test("answers in time when the database does not", async () => {
  const log = mock.method(console, "error", () => {});
  const started = Date.now();
  const { status, body } = await send({ name: "Ana" });
  assert.equal(status, 500);
  assert.equal(body.success, false);
  assert.equal(body.message, "We could not save your submission right now. Please try again shortly.");
  assert.ok(Date.now() - started < 2000);
  assert.ok(!JSON.stringify(log.mock.calls.map((c) => c.arguments)).includes("Ana"), "logs hold no personal data");
  log.mock.restore();
});

test("limits attempts even while the database is down", async () => {
  mock.method(console, "error", () => {});
  const statuses = [];
  for (let i = 0; i < 6; i++) statuses.push((await send({ name: "Ana" })).status);
  assert.deepEqual(statuses, [500, 500, 500, 500, 500, 429]);
  mock.restoreAll();
});

test("refuses other sites and explains invalid fields, without counting them", async () => {
  for (let i = 0; i < 8; i++) {
    assert.equal((await send({ name: "Ana" }, { "sec-fetch-site": "cross-site" })).status, 403);
    assert.deepEqual(await send({ name: " " }), {
      status: 400,
      body: { success: false, message: "Please fix the highlighted fields.", errors: { name: "Name is required." } },
    });
  }
});

test("ignores a form whose hidden field was filled in", async () => {
  assert.deepEqual(await send({ name: "Ana", website: "x" }), {
    status: 200,
    body: { success: true, message: "Thanks." },
  });
});
