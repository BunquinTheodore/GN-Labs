import { after, beforeEach, mock, test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import "./test-env.ts";

type Email = { from: string; to: string; subject: string; html: string };
let answer: "ok" | "never" = "ok";
const sent: Email[] = [];
const provider = createServer(async (request, response) => {
  let body = "";
  for await (const chunk of request) body += chunk;
  sent.push(JSON.parse(body));
  if (answer === "ok") response.setHeader("content-type", "application/json").end('{"id":"1"}');
});
await new Promise<void>((resolve) => provider.listen(0, "127.0.0.1", resolve));
process.env.RESEND_BASE_URL = `http://127.0.0.1:${(provider.address() as AddressInfo).port}`;
after(() => {
  provider.closeAllConnections();
  provider.close();
});

const { TEAM_NOTIFICATION_EMAIL, renderNotificationEmail, sendTeamNotification } = await import("./email.ts");

beforeEach(() => {
  sent.length = 0;
  answer = "ok";
  process.env.RESEND_API_KEY = "re_test\n"; // pasted settings often end in a line break
  process.env.RESEND_FROM = "GN Labs <hello@example.com>\n";
});

test("shows what a visitor typed as plain text", () => {
  const html = renderNotificationEmail("New", [["Name", `<a href="https://x.example">Ana</a>\n<img src=x onerror='a'>&amp;`]], "Note");
  assert.ok(!/<a|<img/.test(html));
  assert.ok(html.includes("&lt;a href=&quot;https://x.example&quot;&gt;Ana&lt;/a&gt;<br/>&lt;img src=x onerror=&#39;a&#39;&gt;&amp;amp;"));
});

test("sends to the team inbox only, from the configured sender", async () => {
  assert.equal(await sendTeamNotification({ subject: "Hi", html: "<p>Hi</p>" }), true);
  assert.deepEqual(sent, [
    { from: "GN Labs <hello@example.com>", to: TEAM_NOTIFICATION_EMAIL, subject: "Hi", html: "<p>Hi</p>" },
  ]);
});

test("gives up when the email provider does not answer", async () => {
  answer = "never";
  const log = mock.method(console, "error", () => {});
  const started = Date.now();
  assert.equal(await sendTeamNotification({ subject: "Hi", html: "" }, 100), false);
  assert.ok(Date.now() - started < 2000);
  log.mock.restore();
});

test("keeps the subject, which can hold a name, out of the logs", async () => {
  delete process.env.RESEND_API_KEY;
  const log = mock.method(console, "warn", () => {});
  assert.equal(await sendTeamNotification({ subject: "New talent pool signup: Ana Cruz", html: "" }), false);
  assert.equal(log.mock.callCount(), 1);
  assert.ok(!String(log.mock.calls[0].arguments).includes("Ana"));
  log.mock.restore();
});
