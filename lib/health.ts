// Logic for GET /api/health, read by scripts/watchdog.mjs. It answers "is this
// deployment able to deliver a lead?" with flags only: no keys, addresses or numbers.
import { timingSafeEqual } from "node:crypto";

export type EmailState = "ok" | "missing" | "rejected" | "unknown";

export interface HealthReport {
  site: string;
  commit: string | null;
  email: EmailState;
  leadEmail: boolean;
  voice: "ok" | "unset";
}

type Env = Record<string, string | undefined>;
type Fetch = (url: string, init: RequestInit) => Promise<Response>;

/**
 * Asks Resend whether the key is accepted, with a read that sends nothing. The sites
 * use a send-only key, which Resend refuses to list domains for ("restricted_api_key");
 * that refusal still proves the key is real. Only an explicit "invalid" is "rejected".
 */
export async function emailKeyState(apiKey: string | undefined, fetchImpl: Fetch = fetch): Promise<EmailState> {
  if (!apiKey) return "missing";
  try {
    const res = await fetchImpl("https://api.resend.com/domains", { headers: { Authorization: `Bearer ${apiKey}` } });
    if (res.ok) return "ok";
    const body = (await res.json().catch(() => ({}))) as { name?: string; message?: string };
    if (body.name === "restricted_api_key") return "ok";
    if (/api key is invalid/i.test(body.message ?? "")) return "rejected";
    return "unknown";
  } catch {
    return "unknown";
  }
}

export function healthReport(env: Env, email: EmailState, site: string): HealthReport {
  return {
    site,
    commit: env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? null,
    email,
    leadEmail: Boolean(env.LEAD_EMAIL),
    voice: env.TWILIO_AUTH_TOKEN && env.CALL_FORWARD_TO ? "ok" : "unset",
  };
}

/** True only when a token is configured and the caller sent exactly that token. */
export function tokenMatches(expected: string | undefined, given: string | null): boolean {
  if (!expected || !given) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(given);
  return a.length === b.length && timingSafeEqual(a, b);
}
