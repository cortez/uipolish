import { abs } from "@/lib/seo/site";

export const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, OPTIONS",
  "access-control-allow-headers": "authorization, content-type",
};

export const CACHED = { "cache-control": "public, s-maxage=86400, stale-while-revalidate=604800" };

export function json(body: unknown, init: ResponseInit = {}) {
  return Response.json(body, {
    ...init,
    headers: { ...CORS, "cache-control": "no-store", ...init.headers },
  });
}

export type ErrorCode = "not_found" | "method_not_allowed" | "topic_not_found";

export function apiError(
  status: number,
  code: ErrorCode,
  message: string,
  hint: string,
  extra: Record<string, unknown> = {},
  headers: Record<string, string> = {},
) {
  return json({ error: { code, message, hint, docs: abs("/openapi.json"), ...extra } }, { status, headers });
}

export const preflight = () => new Response(null, { status: 204, headers: CORS });

export const methodNotAllowed = () =>
  apiError(405, "method_not_allowed", "This endpoint only answers GET.", "Send a GET request. The API is read-only.", {}, { allow: "GET, OPTIONS" });
