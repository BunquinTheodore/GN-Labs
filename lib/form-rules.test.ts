import { test } from "node:test";
import assert from "node:assert/strict";
import { parseFields } from "./fields.ts";
import { consultationRules, jobRules, talentRules } from "./form-rules.ts";

test("an empty form names every required field", () => {
  const missing = (rules: Parameters<typeof parseFields>[1]) => {
    const result = parseFields({}, rules);
    return "errors" in result ? Object.keys(result.errors) : [];
  };
  assert.deepEqual(missing(consultationRules), ["name", "company", "email", "automationGoal"]);
  assert.deepEqual(missing(talentRules), ["name", "email", "role"]);
  assert.deepEqual(missing(jobRules), ["title", "company", "contactEmail", "location", "employmentType", "description"]);
});
