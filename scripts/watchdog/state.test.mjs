import { describe, expect, it } from "vitest";
import { transition } from "./state.mjs";

const T0 = Date.parse("2026-12-14T08:00:00Z");
const MIN = 60_000;
const fail = (id, extra = {}) => ({ id, ok: false, label: `label ${id}`, detail: "HTTP 500", ...extra });
const pass = (id) => ({ id, ok: true, label: `label ${id}`, detail: "" });

describe("transition", () => {
  it("stays silent on the first failure and alerts on the second in a row", () => {
    const first = transition({}, [fail("a")], T0);
    expect(first.alerts).toEqual([]);
    const second = transition(first.next, [fail("a")], T0 + 15 * MIN);
    expect(second.alerts).toEqual([{ id: "a", label: "label a", detail: "HTTP 500" }]);
  });

  it("does not repeat an open alert, then reminds once a day", () => {
    let s = transition({}, [fail("a")], T0).next;
    s = transition(s, [fail("a")], T0 + 15 * MIN).next;
    const quiet = transition(s, [fail("a")], T0 + 30 * MIN);
    expect([quiet.alerts, quiet.reminders]).toEqual([[], []]);
    const nextDay = transition(quiet.next, [fail("a")], T0 + 15 * MIN + 24 * 60 * MIN);
    expect(nextDay.reminders).toHaveLength(1);
    expect(transition(nextDay.next, [fail("a")], T0 + 25 * 60 * MIN).reminders).toEqual([]);
  });

  it("sends one recovery when an open problem passes again", () => {
    let s = transition({}, [fail("a")], T0).next;
    s = transition(s, [fail("a")], T0 + 15 * MIN).next;
    const back = transition(s, [pass("a")], T0 + 30 * MIN);
    expect(back.recoveries).toEqual([{ id: "a", label: "label a" }]);
    expect(back.next.a).toBeUndefined();
    expect(transition(back.next, [pass("a")], T0 + 45 * MIN).recoveries).toEqual([]);
  });

  it("forgets a single blip without any push", () => {
    const s = transition({}, [fail("a")], T0).next;
    const back = transition(s, [pass("a")], T0 + 15 * MIN);
    expect([back.alerts, back.recoveries]).toEqual([[], []]);
    expect(transition(back.next, [fail("a")], T0 + 30 * MIN).alerts).toEqual([]);
  });

  it("alerts at once for a check that needs only one failure", () => {
    expect(transition({}, [fail("login", { need: 1 })], T0).alerts).toHaveLength(1);
  });

  it("leaves a check alone when it could not run or was not part of this run", () => {
    let s = transition({}, [fail("a"), fail("deep")], T0).next;
    const r = transition(s, [{ id: "a", ok: null, label: "x", detail: "" }], T0 + 15 * MIN);
    expect(r.alerts).toEqual([]);
    expect(r.next).toEqual(s);
  });

  it("carries the latest detail into the reminder", () => {
    let s = transition({}, [fail("a", { need: 1 })], T0).next;
    const r = transition(s, [fail("a", { detail: "3 pages" })], T0 + 24 * 60 * MIN);
    expect(r.reminders[0].detail).toBe("3 pages");
  });
});
