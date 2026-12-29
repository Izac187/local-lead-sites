import { createHmac, timingSafeEqual } from "node:crypto";

type Params = Record<string, string>;

export interface VoiceConfig {
  siteName: string;
  /** Owner phone the tracking number forwards to, E.164. */
  forwardTo: string;
  /** Public URL of the voice route, no query string. */
  baseUrl: string;
}

/** Twilio request signature: HMAC-SHA1 over the URL plus sorted key+value pairs, base64. */
export function twilioSignature(authToken: string, url: string, params: Params): string {
  const data = Object.keys(params)
    .sort()
    .reduce((acc, key) => acc + key + params[key], url);
  return createHmac("sha1", authToken).update(data, "utf8").digest("base64");
}

export function isValidTwilioRequest(
  authToken: string,
  signature: string | null,
  url: string,
  params: Params
): boolean {
  if (!signature) return false;
  const expected = Buffer.from(twilioSignature(authToken, url, params));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/**
 * Download a voicemail mp3 from Twilio. Recording URLs need the account's login, so the
 * owner cannot open them from an email; the route attaches the audio instead.
 * Twilio can call the webhook before the file is ready, hence the retries. Null on failure.
 */
export async function fetchRecording(
  recordingUrl: string,
  accountSid: string,
  authToken: string,
  fetchImpl: typeof fetch = fetch,
  retryDelayMs = 1000
): Promise<Buffer | null> {
  const headers = { Authorization: "Basic " + Buffer.from(`${accountSid}:${authToken}`).toString("base64") };
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
    try {
      const res = await fetchImpl(`${recordingUrl}.mp3`, { headers });
      if (res.ok) return Buffer.from(await res.arrayBuffer());
    } catch {
      // try again
    }
  }
  return null;
}

const xml = (body: string) => `<?xml version="1.0" encoding="UTF-8"?><Response>${body}</Response>`;

/**
 * TwiML for each step of an inbound call:
 * incoming -> ring the owner; whisper -> played to the owner, who presses 1;
 * accept -> bridge or drop; after -> voicemail if never bridged; recorded -> goodbye.
 * Pressing 1 keeps the owner's personal voicemail from "answering" the call.
 * The owner's phone shows the tracking number that was called (Twilio's "To"), not the
 * stranger's number: saved as a contact, it rings through "silence unknown callers"
 * and says which site the lead is for. The caller's number is in the report and emails.
 */
export function voiceTwiml(step: string, params: Params, cfg: VoiceConfig): string | null {
  const url = (s: string) => `${cfg.baseUrl}?step=${s}`;
  switch (step) {
    case "incoming": {
      const callerId = /^\+\d{8,15}$/.test(params.To ?? "") ? ` callerId="${params.To}"` : "";
      return xml(
        `<Dial${callerId} timeout="20" answerOnBridge="true" action="${url("after")}">` +
          `<Number url="${url("whisper")}">${cfg.forwardTo}</Number></Dial>`
      );
    }
    case "whisper":
      return xml(
        `<Gather numDigits="1" timeout="8" action="${url("accept")}">` +
          `<Say>${cfg.siteName} lead. Press 1 to connect.</Say></Gather><Hangup/>`
      );
    case "accept":
      return xml(params.Digits === "1" ? "" : "<Hangup/>");
    case "after": {
      const bridged = params.DialBridged
        ? params.DialBridged === "true"
        : params.DialCallStatus === "completed";
      if (bridged) return xml("<Hangup/>");
      return xml(
        `<Say>Thanks for calling ${cfg.siteName}. We can't take your call right now. ` +
          `Please leave your name, number, and what you need after the beep, and we will call you back.</Say>` +
          `<Record maxLength="120" playBeep="true" action="${url("recorded")}"/><Hangup/>`
      );
    }
    case "recorded":
      return xml("<Say>Thank you. Goodbye.</Say><Hangup/>");
    default:
      return null;
  }
}
