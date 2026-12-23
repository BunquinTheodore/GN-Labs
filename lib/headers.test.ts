import { test } from "node:test";
import assert from "node:assert/strict";
import config from "../next.config.ts";

const [{ source, headers }] = await config.headers!();
const header = (name: string) => headers.find(({ key }) => key === name)?.value;
const csp = new Map(
  header("Content-Security-Policy")!
    .split("; ")
    .map((directive) => [directive.split(" ")[0], directive.split(" ").slice(1).join(" ")]),
);

test("every page and API route gets the security headers", () => {
  assert.equal(source, "/:path*");
  assert.equal(header("X-Content-Type-Options"), "nosniff");
  assert.equal(header("X-Frame-Options"), "DENY");
  assert.equal(header("Cross-Origin-Opener-Policy"), "same-origin");
  assert.match(header("Strict-Transport-Security")!, /max-age=\d{8}/);
});

test("pages load nothing from other sites, and forms are only sent by our own script", () => {
  assert.equal(csp.get("default-src"), "'none'");
  assert.equal(csp.get("form-action"), "'none'");
  assert.equal(csp.get("frame-ancestors"), "'none'");
  assert.equal(csp.get("base-uri"), "'none'");
  assert.equal(csp.get("script-src-attr"), "'none'");
  for (const [directive, sources] of csp) {
    assert.match(sources, /^('none'|'self'( 'unsafe-inline'| data:)?)$/, directive);
  }
});
