import { describe, expect, it } from "vitest";
import { calculateWarmotech, cutBars, cutPieces, estimateMFrame, estimatePro, proSupports, holdersHorizontal, holdersVertical, mframePieces, proPieces, proScrewLengthMm, proScrewsPerPiece, supportsRequired } from "./engine.server";
import { DEFAULT_SETTINGS } from "@/components/warmotech/shared";
import { DEFAULT_SAW_KERF_MM, STOCK_OPTIONS } from "./types";

const win = (width: number, height: number, qty = 1) => ({ label: "A1", width, height, qty });

describe("PRO / PRO+ rules (assembly instructions 002-MI-2024-07-19)", () => {
  it("bottom and top are 160 mm longer than the opening, sides equal its height", () => {
    expect(proPieces(win(1000, 1440)).map((p) => p.length)).toEqual([1160, 1160, 1440, 1440]);
  });
  it("wall screws 150 mm from each end and at most 700 mm apart", () => {
    expect(proScrewsPerPiece(1160)).toBe(3);
    expect(proScrewsPerPiece(1440)).toBe(3);
    expect(proScrewsPerPiece(2750)).toBe(5);
    expect(proScrewsPerPiece(250)).toBe(2);
  });
  it("minimum screw length follows the wall-type table", () => {
    expect(proScrewLengthMm("concrete", "pro_plus", 90)).toBe(122);
    expect(proScrewLengthMm("concrete", "pro", 90)).toBe(152);
    expect(proScrewLengthMm("ceramic", "pro_plus", 100)).toBe(212);
    expect(proScrewLengthMm("silicate", "pro", 70)).toBe(152);
  });
  it("one 600 ml adhesive pack covers about 6 m of profile", () => {
    expect(estimatePro({ openings: [win(1000, 1440)], kind: "pro_plus", height: 80, wall: "concrete" }).adhesivePacks).toBe(1);
    expect(estimatePro({ openings: [win(1000, 1440, 2)], kind: "pro_plus", height: 80, wall: "concrete" }).adhesivePacks).toBe(2);
  });
  it("supports are mandatory only on ceramic, expanded-clay and aerated blocks", () => {
    expect(supportsRequired("aerated")).toBe(true);
    expect(supportsRequired("concrete")).toBe(false);
  });
  it("has no brackets in the parts list", () => {
    const r = estimatePro({ openings: [win(1000, 1440)], kind: "pro", height: 80, wall: "concrete" });
    expect(r.bom.some((l) => l.id === "wallHolder" || l.id === "bottomHolder")).toBe(false);
    expect(r.screws).toBe(12);
  });
});

describe("M FRAME rules (Optimator / installation manual 002-MI-2022-07-26)", () => {
  it("horizontal sill frame adds gap and two profile thicknesses to the width", () => {
    const [b, , l] = mframePieces(win(1000, 1000), "horizontal_sill", 15);
    expect([b.length, l.length]).toEqual([1110, 1030]);
  });
  it("holders 200 mm from corners and at most 800 mm apart", () => {
    expect(holdersHorizontal(400)).toBe(2);
    expect(holdersHorizontal(1200)).toBe(3);
    expect(holdersVertical(600)).toBe(1);
    expect(holdersVertical(1201)).toBe(3);
  });
  it("uses M120 up to 190 mm and M180 above", () => {
    const spec = (width: 150 | 200) => estimateMFrame({ openings: [win(1000, 1000)], width, gap: 15 }).best.bom.find((l) => l.id === "bottomHolder")?.spec;
    expect(spec(150)).toBe("M120");
    expect(spec(200)).toBe("M180");
  });
  it("counts 8 corner screws and 12 KPS anchors per opening", () => {
    const bom = estimateMFrame({ openings: [win(1000, 1000, 2)], width: 150, gap: 15 }).best.bom;
    expect(bom.find((l) => l.id === "cornerScrew")?.qty).toBe(16);
    expect(bom.find((l) => l.id === "kps")?.qty).toBe(24);
  });
});

describe("cutting from 2750 mm bars", () => {
  it("a piece longer than one bar uses a full bar plus a joined remainder", () => {
    expect(cutBars([3000])).toMatchObject({ bars: 2, joints: 1 });
  });
  it("reuses offcuts across openings", () => {
    // 4 × 1300 mm: two per bar, 150 mm scrap each
    expect(cutBars([1300, 1300, 1300, 1300])).toMatchObject({ bars: 2, scrapMm: 300 });
  });
});

describe("bar-by-bar cutting list", () => {
  it("starts both Optimators with the requested editable 4 mm saw kerf", () => {
    expect(DEFAULT_SAW_KERF_MM).toBe(4);
    expect(DEFAULT_SETTINGS.kerf).toBe(4);
  });
  it("every bar in the plan holds exactly the pieces it lists", () => {
    const r = estimatePro({ openings: [win(1200, 1400, 4), win(900, 1400, 2)], kind: "pro_plus", height: 80, wall: "concrete" });
    const barsInPlan = r.patterns.reduce((s, p) => s + p.count, 0);
    expect(barsInPlan).toBe(r.bars);
    const cutTotal = r.patterns.reduce((s, p) => s + p.count * p.cuts.reduce((a, c) => a + c.length, 0), 0);
    expect(cutTotal).toBe(r.demandMm);
    for (const p of r.patterns) expect(p.cuts.reduce((a, c) => a + c.length, 0) + p.rest).toBe(p.stock);
  });
  it("never joins a part shorter than 300 mm", () => {
    const r = estimatePro({ openings: [win(1200, 1400, 4), win(900, 1400, 2), win(1000, 2100, 1), win(2650, 1400, 1)], kind: "pro_plus", height: 80, wall: "aerated" });
    for (const p of r.patterns) for (const c of p.cuts) if (c.joined) expect(c.length).toBeGreaterThanOrEqual(300);
  });
  it("saw kerf is taken from the bar at every cut", () => {
    const r = cutPieces([{ label: "A", role: "bottom", length: 1300 }, { label: "A", role: "top", length: 1300 }], 2750, 350, 3);
    expect(r.bars).toBe(1);
    expect(r.patterns[0].rest).toBe(2750 - 2 * 1303);
  });
  it("one calculation returns BOM, pieces and U-value for both systems", () => {
    const base = { openings: [win(1000, 1440)], kind: "pro_plus" as const, height: 80 as const, wall: "aerated" as const, width: 150 as const, gap: 15, kerf: 0 };
    const pro = calculateWarmotech({ ...base, system: "pro" });
    expect(pro.uValue).toBe(0.7);
    expect(pro.supports).toBe(true);
    expect(pro.pieces).toEqual([{ label: "A1", role: "bottom", length: 1160, qty: 1 }, { label: "A1", role: "top", length: 1160, qty: 1 }, { label: "A1", role: "left", length: 1440, qty: 1 }, { label: "A1", role: "right", length: 1440, qty: 1 }, { label: "A1", role: "support", length: 150, qty: 2 }]);
    const mf = calculateWarmotech({ ...base, system: "mframe" });
    expect(mf.uValue).toBe(0.59);
    expect(mf.strategy).toBeDefined();
  });
});

describe("choosing profile lengths", () => {
  it("offers the lengths Warmotech sells: PRO/PRO+ 1215, 2370 and 2750 mm, M FRAME 2750 mm", () => {
    expect(STOCK_OPTIONS).toEqual({ pro: [1215, 2370, 2750], mframe: [2750] });
  });
  it("only cuts from the lengths the buyer picked", () => {
    const r = cutBars([1000, 1000, 1000], [1215]);
    expect(r.purchase).toEqual([{ length: 1215, count: 3 }]);
    for (const p of r.patterns) expect(p.stock).toBe(1215);
  });
  it("mixes lengths to buy the least profile", () => {
    // 3 × 1000 mm: one 2370 bar (two pieces) + one 1215 bar = 3585 mm, less than 2 × 2750 or 3 × 1215
    const r = cutBars([1000, 1000, 1000], [1215, 2370, 2750]);
    expect(r.purchase).toEqual([{ length: 2370, count: 1 }, { length: 1215, count: 1 }]);
    expect(r.purchasedMm).toBe(3585);
  });
  it("does not add joints by cutting long pieces from short bars", () => {
    // 3000 mm piece: a full 2750 bar + 250 mm from a 1215 bar, one joint (three 1215 bars would need two)
    const r = cutBars([3000], [1215, 2750]);
    expect(r.joints).toBe(1);
    expect(r.purchase).toEqual([{ length: 2750, count: 1 }, { length: 1215, count: 1 }]);
  });
  it("uses every length sold for the system when none is chosen, and lists one BOM row per length", () => {
    const base = { openings: [win(1000, 1000, 1)], kind: "pro_plus" as const, height: 80 as const, wall: "concrete" as const, width: 150 as const, gap: 15, kerf: 0 };
    const pro = calculateWarmotech({ ...base, system: "pro" });
    expect(pro.lengths).toEqual([1215, 2370, 2750]);
    expect(pro.bom.filter((l) => l.id === "profile").map((l) => l.qty)).toEqual(pro.purchase.map((p) => p.count));
    expect(calculateWarmotech({ ...base, system: "mframe" }).lengths).toEqual([2750]);
    expect(calculateWarmotech({ ...base, system: "pro", lengths: [2750] }).purchase.every((p) => p.length === 2750)).toBe(true);
  });
});

describe("recommended purchase", () => {
  const base = { kind: "pro_plus" as const, height: 80 as const, wall: "concrete" as const, width: 150 as const, gap: 15, kerf: 0 };
  const openings = [win(1200, 1400, 4), win(900, 1400, 2), win(600, 600, 3)];
  it("compares the lowest-waste mix of 1215, 2370 and 2750 mm with buying only 2750 mm bars", () => {
    const r = calculateWarmotech({ ...base, system: "pro", openings });
    expect(r.options?.mix.lengths).toEqual([1215, 2370, 2750]);
    expect(r.options?.single.lengths).toEqual([2750]);
    expect(r.options!.single.purchase.every((p) => p.length === 2750)).toBe(true);
    expect(r.options!.mix.purchasedMm).toBeLessThanOrEqual(r.options!.single.purchasedMm);
  });
  it("gives the same recommendation whichever lengths the buyer picked", () => {
    const all = calculateWarmotech({ ...base, system: "pro", openings });
    const only = calculateWarmotech({ ...base, system: "pro", openings, lengths: [2750] });
    expect(only.options).toEqual(all.options);
    expect(only.purchase).toEqual(all.options!.single.purchase);
  });
  it("has no recommendation for M FRAME, which is sold in 2750 mm only", () => {
    expect(calculateWarmotech({ ...base, system: "mframe", openings }).options).toBeUndefined();
  });
});

describe("joining profiles (each part at least 300 mm)", () => {
  const lens = (n: number, l: number) => Array.from({ length: n }, () => l);
  it("joins two offcuts when that saves a bar: 3 × 1800 mm from 2750 mm bars takes 2 bars, not 3", () => {
    const r = cutBars(lens(3, 1800), [2750]);
    expect(r.bars).toBe(2);
    expect(r.joints).toBe(1);
    expect(r.wholeOnly?.bars).toBe(3);
  });
  it("cuts whole pieces only when joining is switched off", () => {
    const r = cutPieces(lens(3, 1800).map((length) => ({ label: "A", role: "bottom" as const, length })), [2750], 300, 0, false);
    expect(r).toMatchObject({ bars: 3, joints: 0 });
  });
  it("keeps whole pieces when joining saves nothing", () => {
    const r = cutBars(lens(4, 1300), [2750]);
    expect(r).toMatchObject({ bars: 2, joints: 0 });
    expect(r.wholeOnly).toBeUndefined();
  });
  it("a piece just longer than a bar is split so the short part is 300 mm, not 50 mm", () => {
    const r = cutBars([2800], [2750]);
    const parts = r.patterns.flatMap((p) => p.cuts).map((c) => c.length).sort((a, b) => b - a);
    expect(parts).toEqual([2500, 300]);
  });
  it("offcuts of 300 mm or more count as reusable, shorter ones as scrap", () => {
    const r = cutBars([2450], [2750]);
    expect(r.patterns[0]).toMatchObject({ rest: 300, restKind: "offcut" });
    expect(cutBars([2460], [2750]).patterns[0].restKind).toBe("scrap");
  });
});

describe("PRO / PRO+ supports (§8: 150 mm pieces of profile)", () => {
  const base = { kind: "pro_plus" as const, height: 80 as const };
  it("cuts 2 supports of 150 mm per window, one under each end of the frame", () => {
    expect(proSupports(win(1200, 1400, 3)).map((p) => p.length)).toEqual(lens6());
  });
  it("adds supports to the cutting plan on aerated, ceramic and expanded-clay walls", () => {
    const r = estimatePro({ ...base, openings: [win(1200, 1400, 2)], wall: "aerated" });
    expect(r.supportCount).toBe(4);
    expect(r.patterns.flatMap((p) => Array(p.count).fill(p.cuts).flat()).filter((c) => c.role === "support")).toHaveLength(4);
    expect(r.bom.find((l) => l.id === "support")?.qty).toBe(4);
  });
  it("leaves supports out on concrete unless asked for", () => {
    expect(estimatePro({ ...base, openings: [win(1200, 1400)], wall: "concrete" }).supportCount).toBe(0);
    expect(estimatePro({ ...base, openings: [win(1200, 1400)], wall: "concrete", supports: true }).supportCount).toBe(2);
  });
  it("supports come out of offcuts: a 1200 × 1400 window on aerated block still needs 3 bars of 2750 mm", () => {
    const r = estimatePro({ ...base, openings: [win(1200, 1400)], wall: "aerated", lengths: [2750] });
    expect(r.bars).toBe(estimatePro({ ...base, openings: [win(1200, 1400)], wall: "concrete", lengths: [2750] }).bars);
  });
  it("two screws per support", () => {
    const a = estimatePro({ ...base, openings: [win(1000, 1440)], wall: "concrete", supports: true });
    const b = estimatePro({ ...base, openings: [win(1000, 1440)], wall: "concrete" });
    expect(a.screws - b.screws).toBe(4);
  });
});
const lens6 = () => Array(6).fill(150);

describe("M FRAME corner layout", () => {
  const base = { kind: "pro_plus" as const, height: 80 as const, wall: "concrete" as const, width: 150 as const, gap: 15, kerf: 0 };
  const openings = [win(2400, 600, 3), win(1200, 1400, 2)];
  it("reports both layouts and recommends the one that buys less profile", () => {
    const r = calculateWarmotech({ ...base, system: "mframe", openings });
    const { layouts, recommended } = r.strategy!;
    const other = recommended === "horizontal_sill" ? "vertical_jamb" : "horizontal_sill";
    expect(layouts[recommended].purchasedMm).toBeLessThanOrEqual(layouts[other].purchasedMm);
    expect(r.strategy!.best).toBe(recommended);
  });
  it("uses the layout the buyer picks", () => {
    const r = calculateWarmotech({ ...base, system: "mframe", openings, corner: "vertical_jamb" });
    expect(r.strategy!.best).toBe("vertical_jamb");
    expect(r.bars).toBe(r.strategy!.layouts.vertical_jamb.bars);
  });
  it("vertical jamb puts the two profile thicknesses on the sides", () => {
    const [b, , l] = mframePieces(win(1000, 1000), "vertical_jamb", 15);
    expect([b.length, l.length]).toEqual([1030, 1110]);
  });
});

describe("PRO+ bottom edge only (levelling beam on supports)", () => {
  const base = { kind: "pro_plus" as const, height: 80 as const, wall: "concrete" as const, kerf: 0 };
  it("cuts only the bottom profile (width + 160 mm) and two supports per window", () => {
    const r = estimatePro({ ...base, openings: [win(1200, 1400, 3)], edges: "bottom" });
    expect(r.pieces.filter((p) => p.role !== "support").map((p) => p.length)).toEqual([1360, 1360, 1360]);
    expect(r.pieces.filter((p) => p.role === "support")).toHaveLength(6);
  });
  it("always cuts supports, even on concrete where the frame does not need them", () => {
    expect(estimatePro({ ...base, openings: [win(1200, 1400)], edges: "bottom", supports: false }).supportCount).toBe(2);
  });
  it("uses the support length the user sets, never under 150 mm", () => {
    expect(estimatePro({ ...base, openings: [win(1200, 1400)], edges: "bottom", supportMm: 220 }).pieces.find((p) => p.role === "support")!.length).toBe(220);
    expect(estimatePro({ ...base, openings: [win(1200, 1400)], edges: "bottom", supportMm: 100 }).supportMm).toBe(150);
  });
});
