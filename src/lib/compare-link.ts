// Shareable /vordlus links (?b=slug:mm,slug:mm): guides open a ready comparison with these.
import { productCatalogue } from "@/content/product-specs";

export const COMPARE_DEFAULTS = ["eps-60", "eps-100", "eps-60-silver-fassaad", "eps-200-perimeeter-pluss"];
/** Perimeter boards go on foundations and plinths, so the example uses a plinth strip, not the whole wall. */
export const isPerimeter = (slug: string) => slug.includes("perimeeter");
/** Usual plinth/foundation insulation height shown above and below ground, m (typically 0.5–1 m). */
export const PLINTH_H = 0.6;
export const nearest = (a: number[], t: number) => a.reduce((p, v) => (Math.abs(v - t) < Math.abs(p - t) ? v : p));
const bySlug = (slug: string) => productCatalogue.find((p) => p.slug === slug);

/** 2–4 valid board:thickness picks from a link; thicknesses snap to the board's own list. Anything else → null. */
export function parsePicks(raw: unknown): { slug: string; mm: number }[] | null {
  if (typeof raw !== "string") return null;
  const seen = new Set<string>();
  const picks = raw.split(",").slice(0, 4).flatMap((part) => {
    const [slug, mm] = part.trim().split(":");
    const p = bySlug(slug);
    if (!p || seen.has(slug)) return [];
    seen.add(slug);
    const want = mm && Number.isFinite(Number(mm)) ? Number(mm) : 100;
    return [{ slug, mm: nearest(p.thicknesses, want) }];
  });
  return picks.length >= 2 ? picks : null;
}

/** Columns, thicknesses and visible count the comparison starts with. */
export function startColumns(picks: { slug: string; mm: number }[] | null) {
  const thick = (slug: string) => nearest(bySlug(slug)!.thicknesses, 100);
  if (!picks) return { cols: COMPARE_DEFAULTS, thk: COMPARE_DEFAULTS.map(thick), n: 2 };
  const rest = COMPARE_DEFAULTS.filter((d) => !picks.some((p) => p.slug === d));
  const cols = [...picks.map((p) => p.slug), ...rest].slice(0, 4);
  return { cols, thk: cols.map((id, i) => picks[i]?.mm ?? thick(id)), n: picks.length };
}
