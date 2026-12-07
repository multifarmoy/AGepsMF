// Server-only whole-envelope transmission estimate; separate from the layer rules (different ground corrections).
import { materialById } from "./data";
import type { EnvelopeSurface, RenovationInput, RenovationOutput, RenovationResult } from "./calc";

export type { EnvelopeSurface, RenovationResult } from "./calc";

/** Added external insulation in series with the existing opaque wall. */
export function insulatedU(existingU: number, mm: number, lambda: number): number {
  if (!Number.isFinite(existingU) || existingU <= 0 || !Number.isFinite(lambda) || lambda <= 0) return 0;
  return 1 / (1 / existingU + Math.max(0, mm) / 1000 / lambda);
}

/** Area-weighted transmission U, not an energy certificate or heating-system demand. */
export function renovationEstimate(surfaces: EnvelopeSurface[], indoor: number, winterMedian: number): RenovationResult {
  const valid = surfaces.filter((s) => Number.isFinite(s.area) && s.area > 0 && Number.isFinite(s.beforeU) && s.beforeU >= 0 && Number.isFinite(s.afterU) && s.afterU >= 0);
  const area = valid.reduce((sum, s) => sum + s.area, 0);
  const beforeH = valid.reduce((sum, s) => sum + s.area * s.beforeU, 0);
  const afterH = valid.reduce((sum, s) => sum + s.area * s.afterU, 0);
  const deltaT = Math.max(0, indoor - winterMedian);
  const beforeKw = valid.reduce((sum, s) => sum + s.area * s.beforeU * (s.temperatureFactor ?? 1), 0) * deltaT / 1000;
  const afterKw = valid.reduce((sum, s) => sum + s.area * s.afterU * (s.temperatureFactor ?? 1), 0) * deltaT / 1000;
  return { area, beforeU: area ? beforeH / area : 0, afterU: area ? afterH / area : 0, beforeKw, afterKw, savedKw: beforeKw - afterKw, savedPercent: beforeKw ? (beforeKw - afterKw) / beforeKw * 100 : 0 };
}

export function epsAfterU(beforeU: number, materialId: string, mm: number) {
  return insulatedU(beforeU, mm, materialById(materialId).lambda);
}

export function calculateRenovation({ wall, others, indoor, winter }: RenovationInput): RenovationOutput {
  const afterWallU = epsAfterU(wall.beforeU, wall.materialId, wall.mm);
  return { afterWallU, estimate: renovationEstimate([{ area: wall.area, beforeU: wall.beforeU, afterU: afterWallU }, ...others], indoor, winter) };
}
