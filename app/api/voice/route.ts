import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { siteConfig } from "@/lib/config";
import { fetchRecording, isValidTwilioRequest, voiceTwiml } from "@/lib/voice";

/** Email the owner a new voicemail as an mp3 attachment. Skipped (logged) when Resend is not configured. */
async function sendVoicemailEmail(params: Record<string, string>, authToken: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("Voicemail received but RESEND_API_KEY is not set:", params.RecordingSid);
    return;
  }
  const audio = await fetchRecording(params.RecordingUrl, params.AccountSid, authToken);
  if (!audio) console.error("Voicemail audio could not be downloaded:", params.RecordingSid);
  const { error } = await new Resend(apiKey).emails.send({
    from: `${siteConfig.siteName} <${process.env.LEAD_FROM_EMAIL ?? `noreply@${siteConfig.domain}`}>`,
    to: [process.env.LEAD_EMAIL ?? siteConfig.email],
    subject: `Voicemail from ${params.From ?? "unknown caller"} | ${siteConfig.siteName}`,
    text: [
      `Caller: ${params.From ?? "unknown"}`,
      `Length: ${params.RecordingDuration ?? "?"} seconds`,
      audio
        ? `Recording attached.`
        : `The recording could not be attached. It is in the Twilio console: ${params.RecordingSid}`,
      ``,
      `Site: ${siteConfig.domain}`,
    ].join("\n"),
    attachments: audio ? [{ filename: "voicemail.mp3", content: audio }] : undefined,
  });
  if (error) console.error("Voicemail email error:", error);
}

/** Twilio voice webhook for this site's tracking number. See lib/voice.ts for the call flow. */
export async function POST(req: NextRequest) {
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const forwardTo = process.env.CALL_FORWARD_TO;
  if (!authToken || !forwardTo) {
    return new NextResponse("Not configured", { status: 404 });
  }

  const baseUrl = `https://${siteConfig.domain}/api/voice`;
  const params: Record<string, string> = {};
  (await req.formData()).forEach((value, key) => {
    if (typeof value === "string") params[key] = value;
  });

  const signature = req.headers.get("x-twilio-signature");
  if (!isValidTwilioRequest(authToken, signature, baseUrl + req.nextUrl.search, params)) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const step = req.nextUrl.searchParams.get("step") ?? "incoming";
  const twiml = voiceTwiml(step, params, { siteName: siteConfig.siteName, forwardTo, baseUrl });
  if (!twiml) return new NextResponse("Unknown step", { status: 400 });

  if (step === "recorded" && params.RecordingUrl) await sendVoicemailEmail(params, authToken);

  return new NextResponse(twiml, { headers: { "Content-Type": "text/xml" } });
}
