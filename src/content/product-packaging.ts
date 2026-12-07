/** Manufacturer packaging values from src/content/data/estplast-eps.md; no estimated weights. */
export type ProductPackage = { thicknessMm: number; boards: number | null; areaM2: number; declaredVolumeM3: number; weightKg: number | null };
const rows = (thicknesses: number[], boards: (number | null)[], areas: number[], volume: number): ProductPackage[] =>
  thicknesses.map((thicknessMm, i) => ({ thicknessMm, boards: boards[i] ?? null, areaM2: areas[i], declaredVolumeM3: volume, weightKg: null }));
export const epsPackaging: Record<string, { packages: ProductPackage[]; note?: string }> = {
  "eps-60": { packages: rows([25, 50, 100, 150], [24, 12, 6, 4], [28.8, 14.4, 7.2, 4.8], 0.72) },
  "eps-60-silver": { packages: rows([50, 100, 150], [12, 6, 4], [14.4, 7.2, 4.8], 0.72) },
  "eps-60-fassaad": { packages: rows([50, 100, 150, 200], [24, 12, 8, 6], [14.4, 7.2, 4.8, 3.6], 0.72) },
  "eps-60-silver-fassaad": { packages: rows([50, 100, 150, 200], [24, 12, 8, 6], [14.4, 7.2, 4.8, 3.6], 0.72) },
  "eps-80": { packages: rows([25, 50, 100, 150], [24, 12, 6, 4], [28.8, 14.4, 7.2, 4.8], 0.72) },
  "eps-100": { packages: rows([25, 50, 100, 150], [24, 12, 6, 4], [28.8, 14.4, 7.2, 4.8], 0.72) },
  "eps-100-silver": { packages: rows([25, 50, 100, 150], [24, 12, 6, 4], [28.8, 14.4, 7.2, 4.8], 0.72) },
  "eps-120-perimeeter-pluss": { packages: rows([50, 100, 150], [10, 5, 3], [12, 6, 3.6], 0.6) },
  "eps-120-perimeeter-w": { packages: rows([50, 100], [null, null], [12, 6], 0.6), note: "Tehniline leht trükib 50 / 100 mm paksuste juures plaatide arvuks „5 / 10”, kuid pindaladeks „12 / 6 m²”. Vastuolu tõttu vajab plaatide arv müüja kinnitust." },
  "eps-150-perimeeter-pluss": { packages: rows([50, 100, 150], [10, 5, 3], [12, 6, 3.6], 0.6) },
  "eps-200-perimeeter-pluss": { packages: rows([50, 100, 150], [10, 5, 3], [12, 6, 3.6], 0.6) },
  "eps-200-perimeeter-w": { packages: rows([50, 100], [10, 5], [12, 6], 0.6) },
  "eps-250-perimeeter-pluss": { packages: rows([50, 100, 150], [10, 5, 3], [12, 6, 3.6], 0.6) },
};