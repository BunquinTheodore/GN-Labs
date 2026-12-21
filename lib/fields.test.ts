import { test } from "node:test";
import assert from "node:assert/strict";
import { parseFields } from "./fields.ts";

const rules = {
  name: { label: "Name", max: 10, required: "Name is required." },
  note: { label: "Note", max: 20, multiline: true },
};

test("rejects non-string and oversized values", () => {
  for (const name of [5, {}, ["a"], true, "x".repeat(11)]) {
    assert.ok("errors" in parseFields({ name }, rules));
  }
  assert.ok("errors" in parseFields(null, rules));
});

test("trims, keeps only known fields and strips line breaks from single lines", () => {
  const result = parseFields({ name: " a\r\nb ", note: "c\nd", extra: "x" }, rules);
  assert.deepEqual(result, { values: { name: "a b", note: "c\nd" } });
});
