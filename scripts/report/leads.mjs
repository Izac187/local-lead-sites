// Lead counts. Leads are emailed by app/api/lead/route.ts and never stored, so form
// leads are counted from Resend's sent-email list (subject "New Lead: … | <siteName>")
// and calls from the Twilio call log. Test submissions and test calls count too.

const inPeriod = (date, period) => date >= period.start && date <= period.end;

/** Count lead emails per site name inside the period, once per email id. */
export function countFormLeads(emails, siteNames, period) {
  const counts = Object.fromEntries(siteNames.map((n) => [n, 0]));
  const seen = new Set();
  for (const e of emails) {
    if (seen.has(e.id)) continue;
    seen.add(e.id);
    if (!e.subject?.startsWith("New Lead:")) continue;
    if (!inPeriod(e.created_at.slice(0, 10), period)) continue;
    const site = siteNames.find((n) => e.subject.endsWith(`| ${n}`));
    if (site) counts[site] += 1;
  }
  return counts;
}

const TIMEOUT_MS = 30_000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** All sent emails back to `since` (YYYY-MM-DD), newest first. */
export async function fetchSentEmails(apiKey, since) {
  const emails = [];
  let after;
  for (let page = 0; page < 50; page++) {
    const url = new URL("https://api.resend.com/emails");
    url.searchParams.set("limit", "100");
    if (after) url.searchParams.set("after", after);
    const res = await fetch(url, { headers: { Authorization: `Bearer ${apiKey}` }, signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!res.ok) throw new Error(`Resend list emails: HTTP ${res.status}`);
    const { data, has_more } = await res.json();
    emails.push(...data);
    const oldest = data.at(-1);
    if (!has_more || !oldest || oldest.created_at.slice(0, 10) < since) break;
    after = oldest.id;
    await sleep(600); // Resend allows 2 requests per second
  }
  return emails;
}

/** Inbound call dates (YYYY-MM-DD, UTC) to `number` since `since`. */
export async function fetchCallDates(sid, token, number, since) {
  const auth = "Basic " + Buffer.from(`${sid}:${token}`).toString("base64");
  const dates = [];
  let next = `/2010-04-01/Accounts/${sid}/Calls.json?PageSize=1000&To=${encodeURIComponent(number)}&StartTime%3E=${since}`;
  while (next) {
    const res = await fetch(`https://api.twilio.com${next}`, { headers: { Authorization: auth }, signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!res.ok) throw new Error(`Twilio call log: HTTP ${res.status}`);
    const body = await res.json();
    for (const call of body.calls) {
      if (call.direction === "inbound") dates.push(new Date(call.start_time).toISOString().slice(0, 10));
    }
    next = body.next_page_uri;
  }
  return dates;
}

// The whisper ("press 1 to connect") and its wait last about 12 seconds, so a forwarded
// leg longer than this means the owner pressed 1 and talked. Twilio does not record the
// key press itself, so a very short answered call can read as not picked up.
const WHISPER_SECONDS = 15;

/** What happened to one inbound call, from its forwarded legs and any voicemail left. */
export function callOutcome(legs, voicemailSeconds) {
  if (legs.some((l) => l.status === "completed" && Number(l.duration) > WHISPER_SECONDS)) return "Answered";
  if (voicemailSeconds > 0) return `Voicemail left (${voicemailSeconds}s)`;
  return legs.length ? "Not picked up" : "Hung up before it rang";
}

/** The newest inbound calls to `number` since `since`: [{ start, from, seconds, outcome }]. */
export async function fetchCallLog(sid, token, number, since, limit = 20) {
  const auth = "Basic " + Buffer.from(`${sid}:${token}`).toString("base64");
  const get = async (path) => {
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}${path}`, {
      headers: { Authorization: auth },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`Twilio call log: HTTP ${res.status}`);
    return res.json();
  };
  const [{ calls }, { recordings }] = await Promise.all([
    get(`/Calls.json?PageSize=100&To=${encodeURIComponent(number)}&StartTime%3E=${since}`),
    get(`/Recordings.json?PageSize=200&DateCreated%3E=${since}`),
  ]);
  const voicemail = new Map(recordings.map((r) => [r.call_sid, Number(r.duration)]));
  const inbound = calls.filter((c) => c.direction === "inbound").slice(0, limit);
  const legs = await Promise.all(inbound.map((c) => get(`/Calls.json?ParentCallSid=${c.sid}`)));
  return inbound.map((c, i) => ({
    start: new Date(c.start_time).toISOString(),
    from: c.from,
    seconds: Number(c.duration),
    outcome: callOutcome(legs[i].calls, voicemail.get(c.sid) ?? 0),
  }));
}

export const countInPeriod = (dates, period) => dates.filter((d) => inPeriod(d, period)).length;
