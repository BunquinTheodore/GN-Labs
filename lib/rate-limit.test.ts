import { test } from "node:test";
import assert from "node:assert/strict";
import { addHit, allowRequest } from "./rate-limit.ts";

const MINUTE = 60 * 1000;

test("allows 5 requests per key per 10 minutes", () => {
  for (let i = 0; i < 5; i++) assert.ok(allowRequest("a", 1000));
  assert.ok(!allowRequest("a", 2000));
  assert.ok(allowRequest("b", 2000));
  assert.ok(allowRequest("a", 1000 + 10 * MINUTE));
});

test("allows 30 requests per key per day", () => {
  let hits: number[] | null = [];
  for (let i = 0; i < 30; i++) {
    hits = addHit(hits!, i * 10 * MINUTE);
    assert.equal(hits?.length, i + 1);
  }
  assert.equal(addHit(hits!, 30 * 10 * MINUTE), null);
  assert.equal(addHit(hits!, 24 * 60 * MINUTE)?.length, 30, "the oldest one no longer counts");
});
