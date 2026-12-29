// "Pages in Google: X of Y" for the report page, from Search Console URL Inspection.
// The API allows 2,000 inspections a day per property, so the page caches this for a day.

type Inspect = (token: string, property: string, url: string) => Promise<boolean | null>;

/** true | false (indexed or not) | null (could not inspect). */
export const inspectUrl: Inspect = async (token, property, url) => {
  try {
    const res = await fetch("https://searchconsole.googleapis.com/v1/urlInspection/index:inspect", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ inspectionUrl: url, siteUrl: property }),
      signal: AbortSignal.timeout(20_000),
    });
    const verdict = (await res.json())?.inspectionResult?.indexStatusResult?.verdict;
    return verdict ? verdict === "PASS" : null;
  } catch {
    return null;
  }
};

export interface Indexed {
  indexed: number;
  total: number;
  notIndexed: string[];
}

/** Inspects every URL, `concurrency` at a time. Pages that could not be inspected are left out of the total. */
export async function indexedCount(
  token: string,
  property: string,
  urls: string[],
  inspect: Inspect = inspectUrl,
  concurrency = 6,
): Promise<Indexed> {
  const verdicts: (boolean | null)[] = new Array(urls.length).fill(null);
  let next = 0;
  const worker = async () => {
    while (next < urls.length) {
      const i = next++;
      verdicts[i] = await inspect(token, property, urls[i]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, urls.length) }, worker));
  return {
    indexed: verdicts.filter((v) => v === true).length,
    total: verdicts.filter((v) => v !== null).length,
    notIndexed: urls.filter((_, i) => verdicts[i] === false),
  };
}
