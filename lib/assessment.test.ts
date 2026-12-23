// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { emailError, firstOpenStep, parseLead } from "./assessment.ts";

const valid = {
  email: " Ana@Example.ph ",
  name: "Ana",
  consent: true,
  answers: {
    business: ["Cafe or restaurant"],
    challenges: ["Building reports", "Copying data between tools"],
    tools: ["Gmail, Sheets"],
    goal: ["Hours back every week"],
    timeline: ["This month"],
  },
};

test("accepts a complete lead and normalises it", () => {
  const result = parseLead({ ...valid, status: "won" });
  assert.ok("lead" in result);
  assert.equal(result.lead.email, "ana@example.ph");
  assert.equal(result.lead.marketingOptIn, false);
  assert.equal(result.lead.answers.challenges, "Building reports, Copying data between tools");
  assert.ok(!("status" in result.lead));
});

test("rejects bad emails", () => {
  for (const bad of ["", "ana", "ana@", "ana@site", "a b@site.com", "a@site..com", "a@site.com,b@site.com", 42]) {
    assert.ok(emailError(bad), String(bad));
  }
  assert.equal(emailError("ivan@xn--e1afmkfd.xn--p1ai"), null);
});

test("keeps names and typed answers to one line of visible text", () => {
  const result = parseLead({
    ...valid,
    name: "Ana\nEmail: other@example.com\u202E",
    answers: { ...valid.answers, tools: ["Gmail\r\nSheets"] },
  });
  assert.ok("lead" in result);
  assert.equal(result.lead.name, "Ana Email: other@example.com");
  assert.equal(result.lead.answers.tools, "Gmail Sheets");
});

test("requires consent and every answer", () => {
  const result = parseLead({ ...valid, consent: "yes", answers: {} });
  assert.ok("errors" in result);
  assert.deepEqual(
    Object.keys(result.errors).sort(),
    ["business", "challenges", "consent", "goal", "timeline", "tools"],
  );
});

test("rejects options that are not on the list, and malformed bodies", () => {
  const result = parseLead({ ...valid, answers: { ...valid.answers, goal: ["<script>"] } });
  assert.ok("errors" in result && result.errors.goal);
  assert.ok("errors" in parseLead(null));
});

test("finds the first step that still needs something", () => {
  const { answers } = valid;
  assert.equal(firstOpenStep({}, "", false), 0);
  assert.equal(firstOpenStep({ ...answers, tools: [" "] }, "ana@example.ph", true), 2);
  assert.equal(firstOpenStep(answers, "ana@", true), 5);
  assert.equal(firstOpenStep(answers, "ana@example.ph", false), 5);
  assert.equal(firstOpenStep(answers, "ana@example.ph", true), 6);
});
