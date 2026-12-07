import { products } from "./content";
import { MATERIALS } from "../calculator/data";
import { epsPackaging } from "./product-packaging";

const specs: Record<string, { lambda: number; compression: number; dimensions: string; thicknesses: number[]; materialId?: string; pdfName: string }> = {
  "eps-60": { lambda: 0.039, compression: 60, dimensions: "1000 × 1200", thicknesses: [25, 50, 100, 150], pdfName: "EPS 60" },
  "eps-60-fassaad": { lambda: 0.039, compression: 60, dimensions: "600 × 1000", thicknesses: [50, 100, 150, 200], materialId: "eps60", pdfName: "EPS 60 Fassaad" },
  "eps-60-silver": { lambda: 0.032, compression: 60, dimensions: "1000 × 1200", thicknesses: [50, 100, 150], materialId: "epsSilver", pdfName: "EPS 60 Silver" },
  "eps-60-silver-fassaad": { lambda: 0.032, compression: 60, dimensions: "600 × 1000", thicknesses: [50, 100, 150, 200], pdfName: "EPS 60 Silver Fassaad" },
  "eps-80": { lambda: 0.038, compression: 80, dimensions: "1000 × 1200", thicknesses: [25, 50, 100, 150], materialId: "eps80", pdfName: "EPS 80" },
  "eps-100": { lambda: 0.037, compression: 100, dimensions: "1000 × 1200", thicknesses: [25, 50, 100, 150], materialId: "eps100", pdfName: "EPS 100" },
  "eps-100-silver": { lambda: 0.031, compression: 100, dimensions: "1000 × 1200", thicknesses: [25, 50, 100, 150], pdfName: "EPS 100 Silver" },
  "eps-120-perimeeter-pluss": { lambda: 0.035, compression: 120, dimensions: "1015 × 1215", thicknesses: [50, 100, 150], materialId: "eps120", pdfName: "EPS 120 Perimeeter Pluss" },
  "eps-120-perimeeter-w": { lambda: 0.035, compression: 120, dimensions: "1000 × 1200", thicknesses: [50, 100], pdfName: "EPS 120 Perimeeter W" },
  "eps-150-perimeeter-pluss": { lambda: 0.034, compression: 150, dimensions: "1015 × 1215", thicknesses: [50, 100, 150], materialId: "eps150", pdfName: "EPS 150 Perimeeter Pluss" },
  "eps-200-perimeeter-pluss": { lambda: 0.033, compression: 200, dimensions: "1015 × 1215", thicknesses: [50, 100, 150], materialId: "eps200", pdfName: "EPS 200 Perimeeter Pluss" },
  "eps-200-perimeeter-w": { lambda: 0.033, compression: 200, dimensions: "1000 × 1200", thicknesses: [50, 100], pdfName: "EPS 200 Perimeeter W" },
  "eps-250-perimeeter-pluss": { lambda: 0.032, compression: 250, dimensions: "1015 × 1215", thicknesses: [50, 100, 150], pdfName: "EPS 250 Perimeeter Pluss" },
};

export const productCatalogue = products.map((product) => {
  const spec = specs[product.slug];
  if (!spec) throw new Error(`Missing product specification: ${product.slug}`);
  const material = MATERIALS.find((m) => m.id === spec.materialId);
  const packaging = epsPackaging[product.slug];
  if (!packaging) throw new Error(`Missing product packaging: ${product.slug}`);
  return { ...product, ...spec, ...packaging, technicalPdf: `https://estplast.ee/pdf/${encodeURIComponent(spec.pdfName)}.pdf?rand=9255`, verifiedAt: "2026-10-18" };
});
export const getProduct = (slug: string) => productCatalogue.find((product) => product.slug === slug);
/** Thermal resistance R_D = d/λD, rounded down to 0.05 (m²·K)/W (EN 13163 convention). */
export const thermalResistance = (thicknessMm: number, lambda: number) =>
  Math.floor(Math.round((thicknessMm / 1000 / lambda) * 10000) / 500) * 0.05;

/** All thicknesses listed in Estplast technical sheets, ascending. */
export const EPS_THICKNESSES = [...new Set(Object.values(specs).flatMap((s) => s.thicknesses))].sort((a, b) => a - b);

/** Keeps products available in ANY of the ticked thicknesses; no ticks = all products. */
export function filterByThickness<T extends { slug: string }>(items: T[], ticked: number[]): T[] {
  if (!ticked.length) return items;
  return items.filter((p) => specs[p.slug]?.thicknesses.some((t) => ticked.includes(t)));
}
