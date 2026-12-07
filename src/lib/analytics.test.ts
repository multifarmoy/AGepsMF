import { describe, expect, it } from "vitest";
import { classifyLink, isBot, isTrackedPath, summarize, weekStart } from "./analytics";

const ORIGIN = "https://estplast.ee";

describe("page statistics", () => {
  it("never counts staff or sign-in pages", () => {
    for (const p of ["/admin", "/admin/analytics", "/auth", "/sales", "/uudised-kiirpost"]) expect(isTrackedPath(p)).toBe(false);
    expect(isTrackedPath("/factory")).toBe(true);
    expect(isTrackedPath("/administration-guide")).toBe(true);
  });

  it("counts same-site PDF/DWG/SVG/MD links as downloads", () => {
    expect(classifyLink("/kasulikku/joonised/01.dwg", ORIGIN)).toEqual({ kind: "download", target: "/kasulikku/joonised/01.dwg" });
    expect(classifyLink("/kasulikku/keskkonnadeklaratsioon.pdf", ORIGIN)?.kind).toBe("download");
    expect(classifyLink("/products", ORIGIN)).toBeNull();
    expect(classifyLink("mailto:estplast@estplast.ee", ORIGIN)).toBeNull();
  });

  it("records other sites as outbound host + path only", () => {
    expect(classifyLink("https://warmotech.com/en/?utm=x", ORIGIN)).toEqual({ kind: "outbound", target: "warmotech.com/en/" });
  });

  it("skips crawlers and missing user agents", () => {
    expect(isBot("Mozilla/5.0 (compatible; Googlebot/2.1)")).toBe(true);
    expect(isBot("")).toBe(true);
    expect(isBot("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) Safari/604.1")).toBe(false);
  });

  it("groups quote requests into Monday-start weeks", () => {
    expect(weekStart("2026-11-09T22:00:00Z")).toBe("2026-11-09");
    expect(weekStart("2026-11-15T10:00:00Z")).toBe("2026-11-09");
    const now = new Date("2026-11-11T12:00:00Z");
    const s = summarize([], ["2026-11-10T08:00:00Z", "2026-11-09T08:00:00Z", "2026-11-03T08:00:00Z"], now, 7);
    expect(s.weeklyQuotes.at(-1)).toEqual({ week: "2026-11-09", count: 2 });
    expect(s.weeklyQuotes.at(-2)).toEqual({ week: "2026-11-02", count: 1 });
    expect(s.totals.quotes).toBe(2); // 3 Nov is outside the 7-day window
  });

  it("ranks pages and downloads by count", () => {
    const now = new Date("2026-11-11T12:00:00Z");
    const row = (kind: string, path: string, target: string | null = null) => ({ created_at: "2026-11-10T09:00:00Z", kind, path, target, referrer_host: null });
    const s = summarize([row("view", "/products"), row("view", "/products"), row("view", "/factory"), row("download", "/kasulikku", "/a.pdf")], [], now, 7);
    expect(s.topPages[0]).toEqual({ key: "/products", count: 2 });
    expect(s.totals).toMatchObject({ views: 3, downloads: 1 });
    expect(s.daily.find((d) => d.day === "2026-11-10")).toEqual({ day: "2026-11-10", views: 3, downloads: 1 });
  });
});
