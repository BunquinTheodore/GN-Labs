// Shared guards for the public POST routes.

export const MAX_BODY_BYTES = 64 * 1024;

type JsonResult = { body: unknown } | { status: 400 | 413 | 415; message: string };

/** Reads a JSON request body, stopping once it passes MAX_BODY_BYTES or takes too long. */
export async function readJsonBody(request: Request, timeoutMs = 15_000): Promise<JsonResult> {
  // Requiring the JSON content type means other sites cannot post here from a
  // visitor's browser without a CORS preflight, which these routes never allow.
  const type = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (type !== "application/json") {
    return { status: 415, message: "Request body must be sent as JSON." };
  }

  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = request.body?.getReader();
  // Cancelling ends the read below, and half a body then fails to parse.
  const timer = setTimeout(() => reader?.cancel().catch(() => {}), timeoutMs);
  try {
    while (reader) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel();
        return { status: 413, message: "Your submission is too large." };
      }
      chunks.push(value);
    }
    return { body: JSON.parse(Buffer.concat(chunks).toString("utf8")) };
  } catch {
    return { status: 400, message: "Request body must be valid JSON." };
  } finally {
    clearTimeout(timer);
  }
}

/** True when a visitor's browser sends this from a page on another site. */
export function isCrossSite(request: Request): boolean {
  const { headers } = request;
  // Browsers fill this in themselves, so it is right behind any proxy or domain.
  const site = headers.get("sec-fetch-site");
  if (site) return site === "cross-site";

  // Older browsers: compare with the host the request arrived on, never with a
  // configured address, so www, the bare domain and preview links all work.
  const origin = headers.get("origin");
  if (!origin) return false;
  const host = URL.canParse(origin) ? new URL(origin).host : null;
  return ![headers.get("host"), headers.get("x-forwarded-host")].some((h) => h?.toLowerCase() === host);
}

/** The caller's IP, from headers that Vercel sets itself. */
export function clientIp(request: Request): string {
  return (
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ||
    "unknown"
  );
}
