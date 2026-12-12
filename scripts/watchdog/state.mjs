// Decides which check results become pushes. Pure: state in, state out.
// State is a map of check id → { fails, open, label, detail, lastPush } holding only
// checks that are currently failing.

const DAY = 86_400_000;

/**
 * results: [{ id, ok: true | false | null, label, detail, need? }]
 *   ok null = the check could not run; it changes nothing.
 *   need   = failures in a row before alerting (default 2; 1 for checks that cannot flap).
 * Checks absent from `results` (the daily ones on a quick run) carry over untouched.
 */
export function transition(previous, results, now) {
  const next = { ...previous };
  const alerts = [];
  const recoveries = [];
  const reminders = [];

  for (const r of results) {
    if (r.ok === null) continue;
    const before = previous[r.id];

    if (r.ok) {
      if (before?.open) recoveries.push({ id: r.id, label: r.label });
      delete next[r.id];
      continue;
    }

    const entry = { ...before, fails: (before?.fails ?? 0) + 1, label: r.label, detail: r.detail };
    const item = { id: r.id, label: r.label, detail: r.detail };
    if (!entry.open && entry.fails >= (r.need ?? 2)) {
      entry.open = true;
      entry.lastPush = now;
      alerts.push(item);
    } else if (entry.open && now - entry.lastPush >= DAY) {
      entry.lastPush = now;
      reminders.push(item);
    }
    next[r.id] = entry;
  }

  return { alerts, recoveries, reminders, next };
}
