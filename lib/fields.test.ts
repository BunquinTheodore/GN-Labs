import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanText, isEmail, parseFields } from "./fields.ts";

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

test("removes characters nobody can see, and keeps real names and emoji intact", () => {
  assert.equal(cleanText("Ana \u202Egnp.exe\u202C"), "Ana gnp.exe");
  assert.equal(cleanText("A\u200Bn\uFEFFa\u0000"), "Ana");
  assert.equal(cleanText("a\u2028b\u0085c"), "a b c");
  assert.equal(cleanText("one\r\ntwo\rthree\u0007", true), "one\ntwo\nthree");
  assert.equal(cleanText("broken \ud800 half"), "broken \ufffd half");
  for (const name of ["Niño Peñaflor", "Zoë O’Brien-Sy", "李小龍", "👩‍💻 Mia", "नमस्ते", "علی‌رضا"]) {
    assert.equal(cleanText(name), name);
  }
  assert.ok("errors" in parseFields({ name: "\u200B\u2060" }, rules), "an invisible name is an empty name");
});

test("accepts one plain email address and nothing else", () => {
  for (const good of [
    "ana@example.ph",
    "first.last+tag@mail.example.co",
    "o'brien@example.ie",
    "x_1@sub-domain.example",
    "123@4you.example",
    "иван@пример.рф",
    "ivan@xn--e1afmkfd.xn--p1ai",
  ]) {
    assert.ok(isEmail(good), good);
  }
  for (const bad of [
    "",
    "ana",
    "ana@",
    "@example.com",
    "ana@site",
    "a b@site.com",
    "a@site..com",
    "a@@site.com",
    "a@site.com,b@site.com",
    "a@site.com;b@site.com",
    "<a@site.com>",
    '"x"@site.com',
    "a@site.com?bcc=b",
    "a@site.com\nBcc: b@site.com",
    "a.@site.com",
    "a@127.0.0.1",
    `${"x".repeat(250)}@site.com`,
  ]) {
    assert.ok(!isEmail(bad), bad);
  }
});
