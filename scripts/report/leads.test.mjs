import { describe, expect, it } from "vitest";
import { countFormLeads } from "./leads.mjs";

const period = { start: "2026-11-14", end: "2026-12-11" };
const email = (id, subject, created_at) => ({ id, subject, created_at });

describe("countFormLeads", () => {
  const emails = [
    email("1", "New Lead: Ana — Atwater | Merced Roofing Pros", "2026-12-01 10:00:00.000000+00"),
    email("2", "New Lead: Bo | Merced Roofing Pros", "2026-11-14 00:00:01.000000+00"),
    email("3", "New Lead: Cy | Hanford HVAC Pros", "2026-12-11 23:59:00.000000+00"),
    email("4", "New Lead: Old | Merced Roofing Pros", "2026-11-13 23:59:00.000000+00"),
    email("5", "Welcome | Merced Roofing Pros", "2026-12-01 10:00:00.000000+00"),
    email("1", "New Lead: Ana — Atwater | Merced Roofing Pros", "2026-12-01 10:00:00.000000+00"),
  ];

  it("counts lead emails per site inside the period, once per email id", () => {
    expect(countFormLeads(emails, ["Merced Roofing Pros", "Hanford HVAC Pros", "Hanford Welding Pros"], period)).toEqual({
      "Merced Roofing Pros": 2,
      "Hanford HVAC Pros": 1,
      "Hanford Welding Pros": 0,
    });
  });
});

describe("callOutcome", () => {
  it("is answered when a forwarded leg outlasts the press-1 message", async () => {
    const { callOutcome } = await import("./leads.mjs");
    expect(callOutcome([{ status: "completed", duration: "95" }], 0)).toBe("Answered");
  });
  it("reports a voicemail when nobody picked up and a message was left", async () => {
    const { callOutcome } = await import("./leads.mjs");
    expect(callOutcome([{ status: "completed", duration: "12" }], 5)).toBe("Voicemail left (5s)");
  });
  it("tells a call nobody picked up from one that ended before ringing", async () => {
    const { callOutcome } = await import("./leads.mjs");
    expect(callOutcome([{ status: "no-answer", duration: "0" }], 0)).toBe("Not picked up");
    expect(callOutcome([{ status: "completed", duration: "12" }], 0)).toBe("Not picked up");
    expect(callOutcome([], 0)).toBe("Hung up before it rang");
  });
});
