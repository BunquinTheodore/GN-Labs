import { test } from "node:test";
import assert from "node:assert/strict";
import "./test-env.ts";

test("pages and API routes can share one database client", async () => {
  // Next.js gives each its own copy of the module inside the same process.
  const load = (copy: string) => import(`./firebase-admin.ts?${copy}`);
  const [pages, api] = [await load("pages"), await load("api")];
  assert.equal(pages.adminDb(), api.adminDb());
});
