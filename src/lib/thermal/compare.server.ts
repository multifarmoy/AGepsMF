import { productCatalogue } from "@/content/product-specs";
import { isPerimeter, nearest } from "@/lib/compare-link";
import { BASE_WALLS, REFERENCE_U } from "./display";
import { energyKWh, heatLossW, profile, surfaceTempInside, uValue, wallArea } from "./physics.server";
import type { CompareInput, CompareResult, ThermalFigures, WallInput, WallResult } from "./types";

const lambdaOf = (slug: string) => {
  const p = productCatalogue.find((x) => x.slug === slug);
  if (!p) throw new Error(`Unknown product ${slug}`);
  return p.lambda;
};

/** Board comparison on a simple box house: insulation layer only, constant outside temperature. */
export function compareBoards(i: CompareInput): CompareResult {
  const area = wallArea(i.length, i.width, i.height);
  const figures = (U: number): ThermalFigures => {
    const w = heatLossW(U, area, i.inside, i.outside);
    return { U, Tsi: surfaceTempInside(U, i.inside, i.outside), w, kw: w / 1000, d30: energyKWh(w, "d30"), m4: energyKWh(w, "m4") };
  };
  const rows = i.boards.map((b) => ({ slug: b.slug, mm: b.mm, ...figures(uValue([{ mm: b.mm, lambda: lambdaOf(b.slug) }])) }));
  return {
    area,
    rows,
    reference: figures(i.referenceU ?? REFERENCE_U),
    // Benchmark is shown at the thickness of the visitor's warmest pick, so the summary compares like with like.
    ...(i.zone ? { benchmark: (() => {
      const b = benchmarkBoard(i.zone);
      const warmest = rows.reduce((a, r) => (r.U < a.U ? r : a), rows[0]);
      const mm = nearest(b.thicknesses, warmest.mm);
      return { slug: b.slug, mm, ...figures(uValue([{ mm, lambda: b.lambda }])) };
    })() } : {}),
  };
}

/**
 * Best-performing Estplast board for the surface: lowest λD among facade boards (wall) or
 * perimeter boards (plinth/foundation); ties go to the stronger board. Prices are not considered.
 */
export function benchmarkBoard(zone: "wall" | "plinth") {
  const fits = productCatalogue.filter((p) => (zone === "plinth" ? isPerimeter(p.slug) : p.slug.includes("fassaad")));
  return [...fits].sort((a, b) => a.lambda - b.lambda || b.compression - a.compression)[0];
}

/** A/B wall section: existing masonry plus optional EPS outside it. */
export function wallSection(i: WallInput): WallResult[] {
  const b = BASE_WALLS.find((x) => x.id === i.baseId) ?? BASE_WALLS[0];
  return i.panels.map((pn) => {
    const layers = [{ mm: b.mm, lambda: b.lambda }, ...(pn.slug ? [{ mm: pn.mm, lambda: lambdaOf(pn.slug) }] : [])];
    const U = uValue(layers);
    const t = profile(layers, i.inside, i.outside);
    return { U, Tsi: t[0], T1: t[1], Tse: t[t.length - 1], q: U * (i.inside - i.outside), base: b.mm, ins: pn.slug ? pn.mm : 0 };
  });
}
