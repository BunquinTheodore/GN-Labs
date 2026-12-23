import { test } from "node:test";
import assert from "node:assert/strict";
import "./test-env.ts";
import { toJob } from "./jobs.ts";

const job = {
  slug: "engineer",
  title: "Engineer",
  company: "Example Co",
  location: "Remote",
  remote: true,
  employmentType: "Full-time",
  postedAt: "2026-12-01",
  summary: "Short.",
  description: "Long.",
  tags: ["ai"],
  isExample: true,
};

test("passes on the public fields of a job and nothing else", () => {
  const request = { id: "1", contactEmail: "hr@example.com", status: "approved", submittedAt: "2026-11-30" };
  assert.deepEqual(toJob({ ...request, ...job, notes: "private" }), job);
});

test("reads a job request that was copied over by hand", () => {
  const copied = toJob({ slug: "engineer", title: "Engineer", description: "Long.", postedAt: { toDate: () => new Date(0) } });
  assert.deepEqual(copied, {
    slug: "engineer",
    title: "Engineer",
    company: "",
    location: "",
    remote: false,
    employmentType: "",
    postedAt: "1970-01-01",
    summary: "",
    description: "Long.",
    tags: [],
    isExample: false,
  });
});

test("skips a document without an address or a title", () => {
  for (const data of [{}, { slug: "a" }, { title: "A" }, { slug: 1, title: "A" }, { slug: "a/b", title: "A" }]) {
    assert.equal(toJob(data), null);
  }
});
