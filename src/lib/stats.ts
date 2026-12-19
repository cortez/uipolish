// Lightweight, zero-dependency live stats for the homepage:
// - Rolling 7-day MCP `tools/call` count via Upstash Redis REST API (optional)
// - Hourly-cached GitHub star count via GitHub REST API
// Both degrade cleanly to `null` when unconfigured or unreachable.

const DAY_MS = 86_400_000;
const KEY_TTL_SECONDS = 8 * 86_400;

function utcDayKey(offsetDays = 0): string {
  const d = new Date(Date.now() - offsetDays * DAY_MS);
  return `mcp:calls:${d.toISOString().slice(0, 10)}`;
}

function upstashConfig(readOnly = false): { url: string; token: string } | null {
  const url = (process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL)?.replace(/\/+$/, "");
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN ??
    (readOnly ? process.env.KV_REST_API_READ_ONLY_TOKEN ?? process.env.KV_REST_API_TOKEN : process.env.KV_REST_API_TOKEN);
  if (!url || !token) return null;
  return { url, token };
}

/** Increment today's UTC bucket on real MCP `tools/call` requests (never pings). */
export async function recordMcpToolCall(): Promise<void> {
  const cfg = upstashConfig(false);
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

async function getWeeklyMcpCalls(): Promise<number | null> {
  const cfg = upstashConfig(true);
  if (!cfg) return null;
  const keys = Array.from({ length: 7 }, (_, i) => utcDayKey(i));
  try {
    const res = await fetch(`${cfg.url}/mget/${keys.map(encodeURIComponent).join("/")}`, {
      headers: { authorization: `Bearer ${cfg.token}` },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { result?: (string | number | null)[] };
    if (!Array.isArray(data.result)) return null;
    const total = data.result.reduce<number>((sum, v) => sum + (Number(v) || 0), 0);
    return total > 0 ? total : null;
  } catch {
    return null;
  }
}

async function getGitHubStars(): Promise<number | null> {
  try {
    const res = await fetch("https://api.github.com/repos/cortez/uipolish", {
      headers: {
        accept: "application/vnd.github+json",
        "user-agent": "uipolish.com",
      },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { stargazers_count?: unknown };
    return typeof data.stargazers_count === "number" && data.stargazers_count > 0 ? data.stargazers_count : null;
  } catch {
    return null;
  }
}

export function formatCompactCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(n);
}

export async function getSiteStats(): Promise<{ weeklyCalls: number | null; stars: number | null }> {
  const [weeklyCalls, stars] = await Promise.all([getWeeklyMcpCalls(), getGitHubStars()]);
  return { weeklyCalls, stars };
}
