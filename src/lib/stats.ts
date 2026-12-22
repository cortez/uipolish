// Lightweight, zero-dependency MCP `tools/call` telemetry via Upstash Redis REST API
// (optional; degrades cleanly to a no-op when unconfigured).

const DAY_MS = 86_400_000;
const KEY_TTL_SECONDS = 8 * 86_400;

function utcDayKey(offsetDays = 0): string {
  const d = new Date(Date.now() - offsetDays * DAY_MS);
  return `mcp:calls:${d.toISOString().slice(0, 10)}`;
}

function upstashConfig(): { url: string; token: string } | null {
  const url = (process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL)?.replace(/\/+$/, "");
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  return { url, token };
}

/** Increment today's UTC bucket on real MCP `tools/call` requests (never pings). */
export async function recordMcpToolCall(): Promise<void> {
  const cfg = upstashConfig();
  if (!cfg) return;
  const key = utcDayKey(0);
  try {
    await fetch(`${cfg.url}/pipeline`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${cfg.token}`,
        "content-type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", key],
        ["EXPIRE", key, KEY_TTL_SECONDS],
      ]),
      signal: AbortSignal.timeout(1500),
    });
  } catch {
    // Best-effort telemetry; never impact MCP latency or availability.
  }
}
