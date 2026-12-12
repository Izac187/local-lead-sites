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
