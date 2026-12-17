import { test } from "node:test";
import assert from "node:assert/strict";
import { allowRequest } from "./rate-limit.ts";

test("allows 5 requests per key per 10 minutes", () => {
  for (let i = 0; i < 5; i++) assert.ok(allowRequest("a", 1000));
  assert.ok(!allowRequest("a", 2000));
  assert.ok(allowRequest("b", 2000));
  assert.ok(allowRequest("a", 1000 + 10 * 60 * 1000));
});
