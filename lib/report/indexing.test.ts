import { describe, expect, it } from "vitest";
import { indexedCount } from "./indexing";

describe("indexedCount", () => {
  it("counts indexed pages and lists the ones Google has not indexed", async () => {
    const verdicts: Record<string, boolean | null> = { "https://a/": true, "https://a/x": false, "https://a/y": true, "https://a/z": null };
    const result = await indexedCount("tok", "https://a/", Object.keys(verdicts), async (_t, _p, url) => verdicts[url], 2);
    expect(result).toEqual({ indexed: 2, total: 3, notIndexed: ["https://a/x"] });
  });
  it("never runs more than the allowed number of inspections at once", async () => {
    let running = 0;
    let peak = 0;
    const inspect = async () => {
      peak = Math.max(peak, ++running);
      await new Promise((r) => setTimeout(r, 5));
      running--;
      return true;
    };
    await indexedCount("tok", "p", ["1", "2", "3", "4", "5", "6", "7"], inspect, 3);
    expect(peak).toBe(3);
  });
});
