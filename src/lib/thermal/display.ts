// Client-safe pieces of the wall tools: published base-wall data, VAT and the colour scale. No formulas.
/**
 * Three wall families. Uninsulated stone, brick and concrete differ only by a few mm of EPS, so one heavy wall
 * stands for all (silikaattellis λ 1,0 — Silikaat AS). Poorbetoon λ 0,12 and mineral wool λ 0,04: Kasulikku guides
 * "Fassaadide hingamise arvutus" (tabel 1) and "Elamute ehitusfüüsikaline uuring" (tabel 3.2).
 */
export const BASE_WALLS = [
  { id: "sil250", mm: 250, lambda: 1.0, label: { et: "Kivi- või betoonsein (silikaattellis 250 mm)", en: "Stone or concrete wall (sand-lime brick 250 mm)", ru: "Каменная или бетонная стена (силикатный кирпич 250 мм)" } },
  { id: "aer240", mm: 240, lambda: 0.12, label: { et: "Gaasbetoonplokk 240 mm", en: "Aerated concrete block 240 mm", ru: "Газобетонный блок 240 мм" } },
  { id: "tim150", mm: 150, lambda: 0.04, label: { et: "Puitkarkass, mineraalvill 150 mm", en: "Timber frame, mineral wool 150 mm", ru: "Каркас, минвата 150 мм" } },
] as const;
export type BaseWallId = (typeof BASE_WALLS)[number]["id"];
/** Assumption shown on the page: typical uninsulated solid brick wall, W/m²K. */
export const REFERENCE_U = 1.2;
/** Estonian standard VAT rate (24 % since 1 July 2025). */
export const VAT_EE = 0.24;
/** 0–1 position of a temperature between outside (0) and inside (1). */
export const tempShare = (T: number, ti: number, te: number) => Math.max(0, Math.min(1, (T - te) / (ti - te || 1)));
/** CSS colour for a temperature on the shared cold → mid → warm scale (design tokens). */
export function tempColor(T: number, ti: number, te: number) {
  const t = tempShare(T, ti, te);
  return t < 0.5
    ? `color-mix(in oklab, var(--thermal-mid) ${Math.round(t * 200)}%, var(--thermal-cold))`
    : `color-mix(in oklab, var(--thermal-warm) ${Math.round((t - 0.5) * 200)}%, var(--thermal-mid))`;
}
