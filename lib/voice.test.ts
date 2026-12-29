import { describe, expect, it } from "vitest";
import { fetchRecording, isValidTwilioRequest, twilioSignature, voiceTwiml } from "./voice";

const cfg = {
  siteName: "Hanford HVAC Pros",
  forwardTo: "+15550001111",
  baseUrl: "https://example.com/api/voice",
};

describe("twilio signature", () => {
  const url = "https://example.com/api/voice?step=after";
  const params = { To: "+15597961710", From: "+15552223333", CallSid: "CA1" };

  it("accepts a signature made with the same token, url and params", () => {
    const sig = twilioSignature("token", url, params);
    expect(isValidTwilioRequest("token", sig, url, params)).toBe(true);
  });

  it("does not depend on param order", () => {
    const sig = twilioSignature("token", url, { CallSid: "CA1", From: "+15552223333", To: "+15597961710" });
    expect(isValidTwilioRequest("token", sig, url, params)).toBe(true);
  });

  it("rejects a wrong token, changed param, changed url, or missing signature", () => {
    const sig = twilioSignature("token", url, params);
    expect(isValidTwilioRequest("other", sig, url, params)).toBe(false);
    expect(isValidTwilioRequest("token", sig, url, { ...params, From: "+15559999999" })).toBe(false);
    expect(isValidTwilioRequest("token", sig, url + "x", params)).toBe(false);
    expect(isValidTwilioRequest("token", null, url, params)).toBe(false);
  });
});

describe("voiceTwiml", () => {
  it("incoming: shows the tracking number that was called as the caller ID", () => {
    expect(voiceTwiml("incoming", { To: "+15597961710", From: "+12095550100" }, cfg)).toContain('<Dial callerId="+15597961710" ');
  });

  it("incoming: sets no caller ID when Twilio's To is missing or not a number", () => {
    expect(voiceTwiml("incoming", {}, cfg)).toContain("<Dial timeout=");
    expect(voiceTwiml("incoming", { To: '"><Say>x' }, cfg)).toContain("<Dial timeout=");
  });

  it("incoming: dials the owner with a whisper and a follow-up action", () => {
    const xml = voiceTwiml("incoming", {}, cfg)!;
    expect(xml).toContain('<Number url="https://example.com/api/voice?step=whisper">+15550001111</Number>');
    expect(xml).toContain('action="https://example.com/api/voice?step=after"');
  });

  it("whisper: announces the site and asks for 1", () => {
    const xml = voiceTwiml("whisper", {}, cfg)!;
    expect(xml).toContain("Hanford HVAC Pros lead. Press 1 to connect.");
    expect(xml).toContain('action="https://example.com/api/voice?step=accept"');
    expect(xml).toContain("<Hangup/>");
  });

  it("accept: bridges only on 1", () => {
    expect(voiceTwiml("accept", { Digits: "1" }, cfg)).not.toContain("<Hangup/>");
    expect(voiceTwiml("accept", { Digits: "5" }, cfg)).toContain("<Hangup/>");
    expect(voiceTwiml("accept", {}, cfg)).toContain("<Hangup/>");
  });

  it("after: hangs up when the call was bridged", () => {
    const xml = voiceTwiml("after", { DialBridged: "true", DialCallStatus: "completed" }, cfg)!;
    expect(xml).not.toContain("<Record");
  });

  it("after: records voicemail when the owner never connected", () => {
    const cases: Record<string, string>[] = [
      { DialBridged: "false", DialCallStatus: "completed" },
      { DialCallStatus: "no-answer" },
      { DialCallStatus: "busy" },
    ];
    for (const p of cases) {
      const xml = voiceTwiml("after", p, cfg)!;
      expect(xml).toContain("<Record");
      expect(xml).toContain('action="https://example.com/api/voice?step=recorded"');
    }
  });

  it("returns null for an unknown step", () => {
    expect(voiceTwiml("nope", {}, cfg)).toBeNull();
  });
});

describe("fetchRecording", () => {
  const url = "https://api.twilio.com/2010-04-01/Accounts/AC1/Recordings/RE1";
  const ok = () => new Response(new Uint8Array([1, 2, 3]), { status: 200 });

  it("downloads the mp3 with the account's basic auth", async () => {
    const calls: [string, RequestInit | undefined][] = [];
    const audio = await fetchRecording(url, "AC1", "token", async (u, init) => {
      calls.push([String(u), init]);
      return ok();
    });
    expect(audio).toEqual(Buffer.from([1, 2, 3]));
    expect(calls[0][0]).toBe(url + ".mp3");
    expect((calls[0][1]!.headers as Record<string, string>).Authorization).toBe(
      "Basic " + Buffer.from("AC1:token").toString("base64")
    );
  });

  it("retries while the recording is not ready yet", async () => {
    let n = 0;
    const audio = await fetchRecording(
      url,
      "AC1",
      "token",
      async () => (++n < 3 ? new Response("", { status: 404 }) : ok()),
      0
    );
    expect(n).toBe(3);
    expect(audio).toEqual(Buffer.from([1, 2, 3]));
  });

  it("returns null when the recording never becomes available or the fetch throws", async () => {
    expect(await fetchRecording(url, "AC1", "token", async () => new Response("", { status: 404 }), 0)).toBeNull();
    expect(
      await fetchRecording(url, "AC1", "token", async () => { throw new Error("network"); }, 0)
    ).toBeNull();
  });
});
