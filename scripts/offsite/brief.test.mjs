import { describe, expect, it } from "vitest";
import { parseList, pickNew, renderLinkBrief, renderProspects } from "./brief.mjs";

describe("parseList", () => {
  it("reads the JSON array out of an agent's answer, with or without surrounding text", () => {
    expect(parseList('[{"url":"https://a.org/x"}]')).toEqual([{ url: "https://a.org/x" }]);
    expect(parseList('Here you go:\n```json\n[{"url":"https://a.org/x"}]\n```\nDone.')).toEqual([{ url: "https://a.org/x" }]);
  });
  it("returns an empty list when there is no readable array", () => {
    expect(parseList("I found nothing useful.")).toEqual([]);
    expect(parseList('{"url":"x"}')).toEqual([]);
  });
});

describe("pickNew", () => {
  const item = (url, extra = {}) => ({ url, name: "n", why: "w", offer: "o", message: "m", ...extra });

  it("keeps at most the limit, skipping pages already offered", () => {
    const found = [item("https://a.org/x"), item("https://b.org/y"), item("https://c.org/z")];
    expect(pickNew(found, ["a.org/x"], 5).map((i) => i.url)).toEqual(["https://b.org/y", "https://c.org/z"]);
    expect(pickNew(found, [], 2)).toHaveLength(2);
  });

  it("treats www, a trailing slash and http as the same page, and drops repeats within one answer", () => {
    const found = [item("http://www.a.org/x/"), item("https://a.org/x")];
    expect(pickNew(found, [], 5)).toHaveLength(1);
    expect(pickNew(found, ["a.org/x"], 5)).toEqual([]);
  });

  it("drops entries without a usable link or a drafted message", () => {
    expect(pickNew([item("not a url"), item("https://a.org/x", { message: "" }), { name: "no url" }], [], 5)).toEqual([]);
  });
});

describe("renderLinkBrief", () => {
  const md = renderLinkBrief("2026-12-14", [
    {
      name: "Hanford HVAC Pros",
      items: [{ url: "https://cityofhanfordca.gov/resources", name: "City resource page", why: "Lists home guides", offer: "AC cost guide", message: "Hello,\nline two" }],
    },
    { name: "Merced Roofing Pros", items: [] },
  ]);

  it("gives each opportunity its page, reason, offer and the drafted message as a quote", () => {
    expect(md).toContain("# Lead sites off-site brief: 2026-12-14");
    expect(md).toContain("### 1. City resource page");
    expect(md).toContain("- Page: https://cityofhanfordca.gov/resources");
    expect(md).toContain("> Hello,\n> line two");
  });

  it("says so when a site has nothing new", () => {
    expect(md).toContain("## Merced Roofing Pros\n\nNothing new this month.");
  });
});

describe("renderProspects", () => {
  it("lists contractors with a licence to check, then the pitch", () => {
    const md = renderProspects("2026-12-14", "Merced Roofing Pros", "C-39", [{ name: "Acme Roofing", license: "123456", city: "Merced", phone: "(209) 555-0100", website: "https://acme.example", note: "Family crew" }], "PITCH TEXT");
    expect(md).toContain("| Acme Roofing | 123456 | Merced | (209) 555-0100 | https://acme.example | Family crew |");
    expect(md).toContain("Check every C-39 licence");
    expect(md.indexOf("PITCH TEXT")).toBeGreaterThan(md.indexOf("Acme Roofing"));
  });
});
