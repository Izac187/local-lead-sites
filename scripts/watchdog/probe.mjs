// Network calls for the watchdog. Every call is a read; none creates a lead, a call,
// a submission or a setting change. Failures come back as { error }, never thrown.
import { run } from "../content/exec.mjs";

const TIMEOUT_MS = 15_000;

/** One HTTP request, redirects not followed. → { status, headers, body, json } or { error }. */
export async function request(url, { method = "GET", headers, body } = {}) {
  try {
    const res = await fetch(url, { method, headers, body, redirect: "manual", signal: AbortSignal.timeout(TIMEOUT_MS) });
    const text = await res.text();
    let json;
    try {
      json = JSON.parse(text);
    } catch {
      json = undefined;
    }
    return { status: res.status, headers: Object.fromEntries(res.headers), body: text, json };
  } catch (err) {
    return { error: err.name === "TimeoutError" ? "timeout" : (err.cause?.code ?? err.message) };
  }
}

/** Is this Mac online at all? Checked first so an outage here is not reported as every site down. */
export const online = async () => (await request("https://www.gstatic.com/generate_204")).status === 204;

/** Search Console URL Inspection. → true | false (indexed or not) | null (could not inspect). */
export async function inspect(token, property, url) {
  const res = await request("https://searchconsole.googleapis.com/v1/urlInspection/index:inspect", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ inspectionUrl: url, siteUrl: property }),
  });
  const verdict = res.json?.inspectionResult?.indexStatusResult?.verdict;
  return verdict ? verdict === "PASS" : null;
}

/** The voice webhook URL Twilio has on file for a number, or undefined when it cannot be read. */
export async function twilioVoiceUrl(sid, authToken, number) {
  const res = await request(
    `https://api.twilio.com/2010-04-01/Accounts/${sid}/IncomingPhoneNumbers.json?PhoneNumber=${encodeURIComponent(number)}`,
    { headers: { Authorization: "Basic " + Buffer.from(`${sid}:${authToken}`).toString("base64") } },
  );
  return res.json?.incoming_phone_numbers?.[0]?.voice_url;
}

/**
 * Registration expiry (ISO date) from the registry's public RDAP record, or undefined.
 * Asks the .com registry directly: the rdap.org lookup service refuses scripted clients.
 */
export async function domainExpiry(domain) {
  if (!domain.endsWith(".com")) return undefined;
  try {
    const res = await fetch(`https://rdap.verisign.com/com/v1/domain/${domain}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    const record = await res.json();
    return record.events?.find((e) => e.eventAction === "expiration")?.eventDate;
  } catch {
    return undefined;
  }
}

/** GitHub's combined status for main ("success" | "pending" | "failure" | "error"), or undefined. */
export async function mainStatus(cwd) {
  const res = await run("gh", ["api", "repos/{owner}/{repo}/commits/main/status", "--jq", ".state"], { cwd, timeoutMs: 30_000 });
  return res.code === 0 ? res.out : undefined;
}
