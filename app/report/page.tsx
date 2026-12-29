import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import type { CallEntry, Count, QueryRow, Search, SiteReport } from "@/lib/report/data";
import { cachedIndexed, cachedReport } from "@/lib/report/load";

// Private report for the site owner: guarded by middleware.ts, hidden from search.
export const dynamic = "force-dynamic";
export const maxDuration = 60;
export const metadata: Metadata = { title: "Lead sites report", robots: { index: false, follow: false } };

const num = (n: number) => n.toLocaleString("en-US");
const signed = (n: number, digits = 0) => (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
const day = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const pathOf = (url: string) => {
  try {
    return new URL(url).pathname;
  } catch {
    return url;
  }
};

type Tone = "good" | "bad" | "flat";
const toneColor: Record<Tone, string> = { good: "var(--success)", bad: "var(--error)", flat: "var(--muted)" };

function Change({ text, tone }: { text: string; tone: Tone }) {
  return (
    <span className="text-sm tabular-nums" style={{ color: toneColor[tone] }}>
      {text}
    </span>
  );
}

function Stat({ label, value, children }: { label: string; value: string; children?: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-sm" style={{ color: "var(--muted)" }}>
        {label}
      </dt>
      <dd className="font-display text-4xl leading-none mt-1 tabular-nums">{value}</dd>
      <div className="mt-1 min-h-5">{children}</div>
    </div>
  );
}

function CountStat({ label, count }: { label: string; count: Count }) {
  if ("unavailable" in count) {
    return (
      <Stat label={label} value="—">
        <Change text={`Not available: ${count.unavailable}`} tone="flat" />
      </Stat>
    );
  }
  const diff = count.current - count.previous;
  return (
    <Stat label={label} value={num(count.current)}>
      <Change text={diff === 0 ? "Same as before" : `${signed(diff)} vs before`} tone={diff > 0 ? "good" : diff < 0 ? "bad" : "flat"} />
    </Stat>
  );
}

function SearchStats({ search }: { search: Search }) {
  const { current, change } = search.scorecard;
  const dir = (n: number, higherIsBetter = true): Tone => (n === 0 ? "flat" : n > 0 === higherIsBetter ? "good" : "bad");
  return (
    <>
      <Stat label="Clicks" value={num(current.clicks)}>
        <Change text={change.clicks === 0 ? "Same as before" : `${signed(change.clicks)} vs before`} tone={dir(change.clicks)} />
      </Stat>
      <Stat label="Impressions" value={num(current.impressions)}>
        {change.impressionsPct === null ? (
          <Change text="Nothing earlier to compare" tone="flat" />
        ) : (
          <Change text={`${signed(Math.round(change.impressionsPct * 100))}% vs before`} tone={dir(change.impressionsPct)} />
        )}
      </Stat>
      <Stat label="Average position" value={current.impressions === 0 ? "—" : current.position.toFixed(1)}>
        {change.position === null ? (
          <Change text="Nothing earlier to compare" tone="flat" />
        ) : (
          <Change text={`${signed(change.position, 1)} vs before (lower is better)`} tone={dir(change.position, false)} />
        )}
      </Stat>
    </>
  );
}

async function IndexedStat({ slug }: { slug: string }) {
  const result = await cachedIndexed(slug);
  if ("error" in result) {
    return (
      <Stat label="Pages in Google" value="—">
        <Change text={`Not available: ${result.error}`} tone="flat" />
      </Stat>
    );
  }
  return (
    <Stat label="Pages in Google" value={`${result.indexed} of ${result.total}`}>
      <Change
        text={result.notIndexed.length ? `Missing: ${result.notIndexed.map(pathOf).join(", ")}` : "Every sitemap page is indexed"}
        tone={result.notIndexed.length ? "bad" : "good"}
      />
    </Stat>
  );
}

function Card({ site }: { site: SiteReport }) {
  return (
    <article className="rounded-xl p-6" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
      <h2 className="font-display text-2xl">{site.name}</h2>
      {site.status === "not-live" ? (
        <p className="mt-3" style={{ color: "var(--muted)" }}>
          Not live yet. No search or lead numbers.
        </p>
      ) : (
        <>
          {"error" in site.search && (
            <p className="mt-3 text-sm" style={{ color: "var(--error)" }}>
              Search Console numbers are not available: {site.search.error}
            </p>
          )}
          <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-6">
            <CountStat label="Calls" count={site.calls} />
            <CountStat label="Form leads" count={site.forms} />
            {"error" in site.search ? null : <SearchStats search={site.search} />}
            <Suspense fallback={<Stat label="Pages in Google" value="…" />}>
              <IndexedStat slug={site.slug} />
            </Suspense>
          </dl>
        </>
      )}
    </article>
  );
}

function Block({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <h3 className="font-semibold text-lg">{title}</h3>
      <p className="text-sm mt-1 mb-3" style={{ color: "var(--muted)" }}>
        {note}
      </p>
      {children}
    </div>
  );
}

const th = "text-left text-sm font-medium px-3 py-2 whitespace-nowrap";
const td = "px-3 py-2 align-top";

function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-lg" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
      <table className="w-full text-[0.95rem] tabular-nums">
        <thead>
          <tr style={{ color: "var(--muted)", borderBottom: "1px solid var(--border)" }}>
            {head.map((h) => (
              <th key={h} scope="col" className={th}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells, i) => (
            <tr key={i} style={i ? { borderTop: "1px solid var(--border)" } : undefined}>
              {cells.map((c, j) => (
                <td key={j} className={td}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const queryRows = (rows: QueryRow[]) => rows.map((q) => [q.query, q.position.toFixed(1), num(q.impressions), pathOf(q.page)]);

const callTime = (iso: string) =>
  new Date(iso).toLocaleString("en-US", { timeZone: "America/Los_Angeles", weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
const phone = (n: string) => {
  const m = /^\+1(\d{3})(\d{3})(\d{4})$/.exec(n);
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : n || "Hidden number";
};
const length = (s: number) => (s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`);

function Calls({ calls }: { calls: CallEntry[] | { unavailable: string } }) {
  const note = "Calls to this site's tracked number since the start of the comparison period, newest first. Times are Pacific.";
  if ("unavailable" in calls) {
    return (
      <Block title="Recent calls" note={note}>
        <p style={{ color: "var(--muted)" }}>Not available: {calls.unavailable}</p>
      </Block>
    );
  }
  return (
    <Block title="Recent calls" note={note}>
      {calls.length === 0 ? (
        <p style={{ color: "var(--muted)" }}>No calls yet.</p>
      ) : (
        <Table
          head={["When", "Caller", "Length", "What happened"]}
          rows={calls.map((c) => [
            callTime(c.start),
            phone(c.from),
            length(c.seconds),
            <span key="o" style={{ color: c.outcome === "Answered" ? "var(--success)" : c.outcome.startsWith("Voicemail") ? "var(--text)" : "var(--error)" }}>
              {c.outcome}
            </span>,
          ])}
        />
      )}
    </Block>
  );
}

function SiteSection({ site }: { site: SiteReport }) {
  if (site.status !== "live") return null;
  const o = "error" in site.search ? null : site.search.opportunities;
  const empty = o && !o.strikingDistance.length && !o.buried.length && !o.cannibalized.length && !o.decaying.length && !o.unseenPages.length;
  return (
    <section className="mt-12" aria-labelledby={`${site.slug}-heading`}>
      <h2 id={`${site.slug}-heading`} className="font-display text-3xl">
        {site.name}
      </h2>
      <div className="mt-5 grid gap-8">
        <Calls calls={site.recentCalls} />
        {empty && <p style={{ color: "var(--muted)" }}>No search opportunities above the thresholds this period.</p>}
        {o && o.strikingDistance.length > 0 && (
          <Block title="Close to page one" note="Searches where the site sits at position 5 to 20. These are the nearest to real traffic.">
            <Table head={["Search", "Position", "Impressions", "Page shown"]} rows={queryRows(o.strikingDistance)} />
          </Block>
        )}
        {o && o.buried.length > 0 && (
          <Block title="Buried past position 20" note="People search for these, but the site shows too far down to be seen.">
            <Table head={["Search", "Position", "Impressions", "Page shown"]} rows={queryRows(o.buried)} />
          </Block>
        )}
        {o && o.cannibalized.length > 0 && (
          <Block title="Split across competing pages" note="Google shows different pages of the site for the same search, which weakens each one.">
            <Table
              head={["Search", "Impressions", "Pages sharing it"]}
              rows={o.cannibalized.map((q) => [q.query, num(q.impressions), q.pages.map((p) => `${pathOf(p.page)} (${Math.round(p.share * 100)}%)`).join(", ")])}
            />
          </Block>
        )}
        {o && o.decaying.length > 0 && (
          <Block title="Losing impressions" note="Pages shown at least 30% less often than in the period before.">
            <Table head={["Page", "Before", "Now"]} rows={o.decaying.map((p) => [pathOf(p.page), num(p.previous), num(p.current)])} />
          </Block>
        )}
        {o && o.unseenPages.length > 0 && (
          <Block title="Pages with no impressions" note="Sitemap pages that never showed in search during the period.">
            <ul className="flex flex-wrap gap-2">
              {o.unseenPages.map((u) => (
                <li key={u} className="rounded-md px-2 py-1 text-sm break-all" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                  {pathOf(u)}
                </li>
              ))}
            </ul>
          </Block>
        )}
      </div>
    </section>
  );
}

export default async function ReportPage() {
  if (!process.env.REPORT_PASSWORD) notFound();
  const report = await cachedReport();
  const { current, previous } = report.periods;
  const fetched = new Date(report.fetchedAt).toLocaleString("en-US", {
    timeZone: "America/Los_Angeles",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
  return (
    <div className="px-4 py-10" style={{ background: "var(--bg)", color: "var(--text)" }}>
      <div className="mx-auto" style={{ maxWidth: "var(--max-w)" }}>
        <h1 className="font-display text-5xl">Lead sites report</h1>
        <p className="mt-3 max-w-2xl" style={{ color: "var(--muted)" }}>
          {day(current.start)} to {day(current.end)}, compared with {day(previous.start)} to {day(previous.end)}. Search Console data runs
          about three days behind. Lead counts include test calls and test form submissions. Numbers fetched {fetched} Pacific and refreshed
          every 15 minutes.
        </p>
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {report.sites.map((site) => (
            <Card key={site.slug} site={site} />
          ))}
        </div>
        {report.sites.map((site) => (
          <SiteSection key={site.slug} site={site} />
        ))}
      </div>
    </div>
  );
}
