import { describe, expect, it } from "vitest";
import { checkDiff } from "./paths.mjs";

describe("checkDiff", () => {
  it("accepts a site's own content files", () => {
    expect(checkDiff(["lib/blogPosts.data.ts", "lib/config.data.ts"], "merced")).toEqual([]);
    expect(checkDiff(["config/sites/hanford-hvac/blog.ts"], "hanford-hvac")).toEqual([]);
  });

  it("rejects code, another site's content, and package files", () => {
    expect(checkDiff(["lib/blogPosts.data.ts", "app/page.tsx"], "merced")).toEqual(["app/page.tsx"]);
    expect(checkDiff(["config/sites/hanford-hvac/blog.ts"], "merced")).toEqual(["config/sites/hanford-hvac/blog.ts"]);
    expect(checkDiff(["lib/blogPosts.data.ts"], "hanford-hvac")).toEqual(["lib/blogPosts.data.ts"]);
    expect(checkDiff(["package.json", "scripts/content/rules.md"], "merced")).toEqual([
      "package.json",
      "scripts/content/rules.md",
    ]);
  });

  it("rejects everything for a site with no content files", () => {
    expect(checkDiff(["lib/blogPosts.data.ts"], "unknown-site")).toEqual(["lib/blogPosts.data.ts"]);
  });
});
