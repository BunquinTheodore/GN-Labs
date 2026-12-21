// Shared guards for the public POST routes.

export const MAX_BODY_BYTES = 64 * 1024;

type JsonResult = { body: unknown } | { status: 400 | 413 | 415; message: string };

/** Reads a JSON request body, stopping once it passes MAX_BODY_BYTES. */
export async function readJsonBody(request: Request): Promise<JsonResult> {
  // Requiring the JSON content type means other sites cannot post here from a
  // visitor's browser without a CORS preflight, which these routes never allow.
  const type = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (type !== "application/json") {
    return { status: 415, message: "Request body must be sent as JSON." };
  }

  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    const reader = request.body?.getReader();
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
  }
}

/** The caller's IP, from headers that Vercel sets itself. */
export function clientIp(request: Request): string {
  return (
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    "unknown"
  );
}
