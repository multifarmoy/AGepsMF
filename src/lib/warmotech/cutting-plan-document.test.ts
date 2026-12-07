import { describe, expect, it } from "vitest";
import { cuttingPlanPageSvgs, cuttingPlanSvg, cuttingPlanText, type CuttingExportOptions } from "./cutting-plan-document";
import type { BarPattern, WarmotechResult } from "./types";

const pattern = (n: number): BarPattern => ({
  count: 2,
  stock: 2750,
  cuts: [{ label: `A${n}`, role: "bottom", length: 1300 }, { label: `A${n}`, role: "top", length: 1300, joined: true }],
  rest: 142,
  restKind: "scrap",
});

function options(count: number): CuttingExportOptions {
  const patterns = Array.from({ length: count }, (_, i) => pattern(i + 1));
  const result: WarmotechResult = {
    system: "pro", stockMm: 2750, lengths: [2750], purchase: [{ length: 2750, count: count * 2 }],
    purchasedMm: count * 5500, openings: count, bars: count * 2, demandMm: count * 5200,
    scrapMm: count * 142, wastePct: 2.6, joints: count, leftoversMm: [], uValue: 0.7,
    bom: [], pieces: [], patterns, minJointPartMm: 300,
  };
  return {
    result,
    settings: "Warmotech PRO+ 80 — Concrete",
    kerf: 4,
    project: { name: "Põhja <puiestee> & partners", site: "Maardu", client: "Client", date: "2026-11-25" },
    tr: (s) => s.en,
  };
}

describe("cutting-plan files", () => {
  it("writes every pattern and cut to TXT, including those beyond the first 30 on screen", () => {
    const text = cuttingPlanText(options(31));
    expect(text).toContain("Bar 31 | 2750 mm | 2 pcs");
    expect(text).toContain("A31 | top | 1300 mm | part of a joined piece");
    expect(text).toContain("kerf 4 mm");
  });

  it("escapes project details in SVG and marks the saw kerf", () => {
    const svg = cuttingPlanSvg(options(1));
    expect(svg).toContain("Põhja &lt;puiestee&gt; &amp; partners");
    expect(svg).not.toContain("Põhja <puiestee>");
    expect(svg).toContain('stroke="#b24b3e"');
    expect(svg).toContain("A1");
  });

  it("paginates PDF source drawings without dropping a pattern", () => {
    const pages = cuttingPlanPageSvgs(options(9));
    expect(pages).toHaveLength(2);
    expect(pages[0]).toContain("Page 1 / 2");
    expect(pages[0]).toContain("Bar 8");
    expect(pages[1]).toContain("Bar 9");
    expect(pages[1]).toContain("Page 2 / 2");
  });

  it("calls an unusable remainder kadu in Estonian exports, never praak", () => {
    const et: CuttingExportOptions = { ...options(1), tr: (s) => s.et };
    const text = cuttingPlanText(et);
    expect(text).toContain("kadu 142 mm");
    expect(text).not.toContain("praak");
    const svg = cuttingPlanSvg(et);
    expect(svg).toContain("kadu 142 mm");
    expect(svg).not.toContain("praak");
  });
});
