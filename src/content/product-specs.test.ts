import { expect, it } from "vitest";
import { productCatalogue, getProduct } from "./product-specs";
it("retains each variant's manufacturer specifications", () => {
  expect(productCatalogue).toHaveLength(13);
  expect(getProduct("eps-100-silver")?.lambda).toBe(0.031);
  expect(getProduct("eps-60-fassaad")?.dimensions).toBe("600 × 1000");
  expect(getProduct("eps-120-perimeeter-w")?.thicknesses).toEqual([50, 100]);
  expect(getProduct("eps-250-perimeeter-pluss")?.compression).toBe(250);
});it("calculates soojustakistus R_D rounded down to 0.05", async () => {
  const { thermalResistance } = await import("./product-specs");
  expect(thermalResistance(100, 0.039).toFixed(2)).toBe("2.55");
  expect(thermalResistance(200, 0.032).toFixed(2)).toBe("6.25");
  expect(thermalResistance(25, 0.038).toFixed(2)).toBe("0.65");
});
it("uses each EPS variant's documented package quantities without estimating weight", () => {
  expect(getProduct("eps-60")?.packages).toEqual([
    { thicknessMm: 25, boards: 24, areaM2: 28.8, declaredVolumeM3: 0.72, weightKg: null },
    { thicknessMm: 50, boards: 12, areaM2: 14.4, declaredVolumeM3: 0.72, weightKg: null },
    { thicknessMm: 100, boards: 6, areaM2: 7.2, declaredVolumeM3: 0.72, weightKg: null },
    { thicknessMm: 150, boards: 4, areaM2: 4.8, declaredVolumeM3: 0.72, weightKg: null },
  ]);
  expect(getProduct("eps-60-fassaad")?.packages.at(-1)?.boards).toBe(6);
  expect(getProduct("eps-200-perimeeter-pluss")?.packages.at(-1)).toEqual({ thicknessMm: 150, boards: 3, areaM2: 3.6, declaredVolumeM3: 0.6, weightKg: null });
  for (const product of productCatalogue) {
    expect(product.packages.map((pack) => pack.thicknessMm)).toEqual(product.thicknesses);
    expect(product.packages.every((pack) => pack.weightKg === null)).toBe(true);
  }
});
it("does not silently correct conflicting EPS 120 W package counts", () => {
  expect(getProduct("eps-120-perimeeter-w")?.packages.map((pack) => pack.boards)).toEqual([null, null]);
  expect(getProduct("eps-120-perimeeter-w")?.packages.map((pack) => pack.areaM2)).toEqual([12, 6]);
});

import { EPS_THICKNESSES, filterByThickness } from "./product-specs";
import { products as allProducts } from "./content";
it("thickness ticks list 25–200 mm", () => {
  expect(EPS_THICKNESSES).toEqual([25, 50, 100, 150, 200]);
});
it("ticking 200 mm keeps only boards sold in 200 mm", () => {
  expect(filterByThickness(allProducts, [200]).map((p) => p.slug)).toEqual(["eps-60-fassaad", "eps-60-silver-fassaad"]);
});
it("no ticks shows all products", () => {
  expect(filterByThickness(allProducts, []).length).toBe(allProducts.length);
});
