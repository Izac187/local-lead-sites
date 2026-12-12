import { describe, expect, it } from "vitest";
import { emailKeyState, healthReport, tokenMatches } from "@/lib/health";

const answer = (status: number, body: unknown) => async () => new Response(JSON.stringify(body), { status });

describe("emailKeyState", () => {
  it("is missing without a key, and asks nobody", async () => {
    const never = async () => {
      throw new Error("should not be called");
    };
    expect(await emailKeyState(undefined, never)).toBe("missing");
  });

  it("accepts a full-access key and a send-only key", async () => {
    expect(await emailKeyState("re_x", answer(200, { data: [] }))).toBe("ok");
    expect(await emailKeyState("re_x", answer(401, { name: "restricted_api_key" }))).toBe("ok");
  });

  it("reports a key the email service calls invalid", async () => {
    expect(await emailKeyState("re_x", answer(400, { name: "validation_error", message: "API key is invalid" }))).toBe("rejected");
  });

  it("is unknown for any other answer or a network failure, so an outage is not called a bad key", async () => {
    expect(await emailKeyState("re_x", answer(500, {}))).toBe("unknown");
    expect(await emailKeyState("re_x", answer(429, { name: "rate_limit_exceeded" }))).toBe("unknown");
    expect(
      await emailKeyState("re_x", async () => {
        throw new Error("network");
      }),
    ).toBe("unknown");
  });
});

describe("healthReport", () => {
  it("reports flags only, never values", () => {
    const report = healthReport(
      { LEAD_EMAIL: "someone@example.com", TWILIO_AUTH_TOKEN: "secret", CALL_FORWARD_TO: "+15550001111", VERCEL_GIT_COMMIT_SHA: "abc1234def" },
      "ok",
      "hanfordhvac.com",
    );
    expect(report).toEqual({ site: "hanfordhvac.com", commit: "abc1234", email: "ok", leadEmail: true, voice: "ok" });
    expect(JSON.stringify(report)).not.toMatch(/example\.com|secret|5550001111/);
  });

  it("shows what is unset", () => {
    expect(healthReport({}, "missing", "x.com")).toEqual({ site: "x.com", commit: null, email: "missing", leadEmail: false, voice: "unset" });
  });
});

describe("tokenMatches", () => {
  it("needs a configured token and an exact match", () => {
    expect(tokenMatches("s3cret-token", "s3cret-token")).toBe(true);
    expect(tokenMatches("s3cret-token", "s3cret-tokeN")).toBe(false);
    expect(tokenMatches("s3cret-token", null)).toBe(false);
    expect(tokenMatches(undefined, "anything")).toBe(false);
    expect(tokenMatches("", "")).toBe(false);
  });
});
