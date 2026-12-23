import { test } from "node:test";
import assert from "node:assert/strict";
import { MAX_BODY_BYTES, clientIp, isCrossSite, readJsonBody } from "./request.ts";

const post = (body: BodyInit, type = "application/json") =>
  new Request("http://x", { method: "POST", headers: { "content-type": type }, body, duplex: "half" } as RequestInit);
const from = (headers: Record<string, string>) => new Request("http://x", { headers });

test("reads JSON and rejects the wrong type, bad JSON and large bodies", async () => {
  assert.deepEqual(await readJsonBody(post('{"a":1}')), { body: { a: 1 } });
  assert.equal(((await readJsonBody(post("{}", "text/plain"))) as { status: number }).status, 415);
  assert.equal(((await readJsonBody(post("{"))) as { status: number }).status, 400);
  const big = JSON.stringify("x".repeat(MAX_BODY_BYTES));
  assert.equal(((await readJsonBody(post(big))) as { status: number }).status, 413);
});

test("stops waiting for a body that never finishes", async () => {
  const endless = new ReadableStream({ start: (c) => c.enqueue(new TextEncoder().encode('{"a":')) });
  const started = Date.now();
  assert.equal(((await readJsonBody(post(endless), 50)) as { status: number }).status, 400);
  assert.ok(Date.now() - started < 1000);
});

test("accepts a form sent from the address the visitor is on, whichever that is", () => {
  process.env.NEXT_PUBLIC_SITE_URL = "https://labs.example\n"; // settings are never consulted
  for (const host of ["labs.example", "www.labs.example", "preview-1.vercel.app", "localhost:3000"]) {
    const origin = `${host.startsWith("localhost") ? "http" : "https"}://${host}`;
    assert.ok(!isCrossSite(from({ host, origin })), host);
    assert.ok(!isCrossSite(from({ host, origin, "sec-fetch-site": "same-origin" })), host);
  }
  const proxied = { host: "internal:3000", "x-forwarded-host": "labs.example", origin: "https://labs.example" };
  assert.ok(!isCrossSite(from(proxied)));
  assert.ok(!isCrossSite(from({ host: "Labs.Example", origin: "https://labs.example" })));
  assert.ok(!isCrossSite(from({ host: "internal", origin: "https://labs.example", "sec-fetch-site": "same-origin" })));
  assert.ok(!isCrossSite(from({ host: "labs.example" })), "no Origin header");
});

test("refuses a form sent by a page on another site", () => {
  const host = "labs.example";
  for (const origin of ["https://other.example", "https://labs.example.other.example", "https://labs.example:8443", "null"]) {
    assert.ok(isCrossSite(from({ host, origin })), origin);
  }
  assert.ok(isCrossSite(from({ host, origin: "https://labs.example", "sec-fetch-site": "cross-site" })));
});

test("prefers the platform IP header, then the address the nearest proxy added", () => {
  const headers = { "x-real-ip": "1.1.1.1", "x-forwarded-for": "2.2.2.2, 3.3.3.3" };
  assert.equal(clientIp(from(headers)), "1.1.1.1");
  assert.equal(clientIp(from({ "x-forwarded-for": "2.2.2.2, 3.3.3.3" })), "3.3.3.3");
  assert.equal(clientIp(from({})), "unknown");
});
