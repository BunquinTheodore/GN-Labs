// Needs the Firestore emulator. See "Dev" in README.md.
import { before, test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { emulator } from "./test-env.ts";

const options = { skip: !emulator && "FIRESTORE_EMULATOR_HOST is not set" };
// Its own project, so these rules do not affect the other tests.
const project = "demo-gn-labs-rules";
const documents = `http://${emulator}/v1/projects/${project}/databases/(default)/documents`;

/** What a browser can send: signed out, signed in, or signed in with an admin claim. */
const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
const token = (claims: object) =>
  `Bearer ${encode({ alg: "none" })}.${encode({ sub: "visitor", iss: `https://securetoken.google.com/${project}`, aud: project, ...claims })}.`;
const callers = {
  "signed out": undefined,
  "signed in": token({}),
  "with an admin claim": token({ admin: true, role: "admin", email: "team@example.com", email_verified: true }),
};

async function call(path: string, authorization?: string, method = "GET", body?: object): Promise<number> {
  const headers = { "content-type": "application/json", ...(authorization && { authorization }) };
  const response = await fetch(documents + path, { method, headers, body: body && JSON.stringify(body) });
  await response.text();
  return response.status;
}
const record = { fields: { email: { stringValue: "ana@example.com" } } };
const owner = "Bearer owner"; // the emulator's name for the server's own access

before(async () => {
  if (!emulator) return;
  const content = await readFile(new URL("../firestore.rules", import.meta.url), "utf8");
  const response = await fetch(`http://${emulator}/emulator/v1/projects/${project}:securityRules`, {
    method: "PUT",
    body: JSON.stringify({ rules: { files: [{ name: "firestore.rules", content }] } }),
  });
  assert.equal(response.status, 200, await response.text());
});

for (const collection of [
  "labs_leads",
  "labs_talent",
  "labs_consultations",
  "labs_job_requests",
  "labs_jobs",
  "labs_limits",
]) {
  test(`browsers cannot read or change ${collection}`, options, async () => {
    assert.equal(await call(`/${collection}/one`, owner, "PATCH", record), 200, "the record exists");
    for (const [caller, authorization] of Object.entries(callers)) {
      const attempt = async (what: string, ...request: [string, string?, string?, object?]) =>
        assert.equal(await call(...request), 403, `${what} ${caller}`);
      const query = { structuredQuery: { from: [{ collectionId: collection }], limit: 1 } };
      await attempt("get", `/${collection}/one`, authorization);
      await attempt("list", `/${collection}`, authorization);
      await attempt("query", ":runQuery", authorization, "POST", query);
      await attempt("create", `/${collection}?documentId=two`, authorization, "POST", record);
      await attempt("update", `/${collection}/one`, authorization, "PATCH", record);
      await attempt("delete", `/${collection}/one`, authorization, "DELETE");
    }
    assert.equal(await call(`/${collection}/one`, owner), 200, "the record is still there");
  });
}
