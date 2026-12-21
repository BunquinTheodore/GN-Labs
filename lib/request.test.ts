import { test } from "node:test";
import assert from "node:assert/strict";
import { MAX_BODY_BYTES, clientIp, readJsonBody } from "./request.ts";

const post = (body: string, type = "application/json") =>
  new Request("http://x", { method: "POST", headers: { "content-type": type }, body });

test("reads JSON and rejects the wrong type, bad JSON and large bodies", async () => {
  assert.deepEqual(await readJsonBody(post('{"a":1}')), { body: { a: 1 } });
  assert.equal(((await readJsonBody(post("{}", "text/plain"))) as { status: number }).status, 415);
  assert.equal(((await readJsonBody(post("{"))) as { status: number }).status, 400);
  const big = JSON.stringify("x".repeat(MAX_BODY_BYTES));
  assert.equal(((await readJsonBody(post(big))) as { status: number }).status, 413);
});

test("prefers the platform IP header", () => {
  const headers = { "x-real-ip": "1.1.1.1", "x-forwarded-for": "2.2.2.2, 3.3.3.3" };
  assert.equal(clientIp(new Request("http://x", { headers })), "1.1.1.1");
});
