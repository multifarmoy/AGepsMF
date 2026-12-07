// Server-only whole-house estimate for the public API: a simple house description in, whole-house
// U-value, wall EPS thickness and quantities, and winter heat loss out. It only combines the
// calculator's existing rules (layer quantities + renovation transmission estimate); no new physics.
import { LOGISTICS, TARGET_U, materialById } from "./data";
import { WASTE_FACTOR, TRUCK_M3, quantities } from "./engine.server";
import { insulatedU, renovationEstimate } from "./renovation.server";
import type { RenovationResult } from "./calc";

export type HouseInput = {
  length?: number; width?: number; perimeter?: number; wallHeight: number;
  footprint?: number; roofArea?: number; floorArea?: number;
  windowArea?: number; windowPct?: number; windowCount?: number; windowW?: number; windowH?: number;
  wallU: number; material: string; mm?: number; targetU?: number;
  windowU: number; windowUAfter?: number; roofU: number; roofUAfter?: number; floorU: number; floorUAfter?: number;
  groundFactor: number; indoor: number; winter: number;
};

export type HouseResult = {
  house: { perimeterM: number; grossFacadeM2: number; windowAreaM2: number; windowSharePercent: number; netWallM2: number; roofM2: number; floorM2: number };
  wall: { beforeU: number; afterU: number; epsMm: number; epsMmFrom: "given" | "target_u"; targetU: number; meetsTarget: boolean };
  eps: { m3: number; packs: number; sheets: number | null; trucks: number; warmotechM: number | null };
  wholeHouse: RenovationResult;
  notes: string[];
};

/** EPS thickness (mm) that brings an existing wall U down to targetU, rounded up to the production step. */
export function epsForTargetU(existingU: number, targetU: number, lambda: number): number {
  if (!(existingU > 0) || !(targetU > 0) || existingU <= targetU) return 0;
  const mm = lambda * (1 / targetU - 1 / existingU) * 1000;
  return Math.min(LOGISTICS.maxMm, Math.max(LOGISTICS.minMm, Math.ceil(mm / LOGISTICS.stepMm - 1e-9) * LOGISTICS.stepMm));
}

export function calculateHouse(i: HouseInput): HouseResult {
  const notes: string[] = [];
  const hasPlan = i.length !== undefined && i.width !== undefined;
  const perimeter = i.perimeter ?? (hasPlan ? 2 * (i.length! + i.width!) : 0);
  const footprint = i.footprint ?? (hasPlan ? i.length! * i.width! : undefined);
  const roof = i.roofArea ?? footprint ?? 0;
  const floor = i.floorArea ?? footprint ?? 0;
  if (i.roofArea === undefined && footprint === undefined) notes.push("Roof not counted: give length and width, footprint or roof_area.");
  if (i.floorArea === undefined && footprint === undefined) notes.push("Ground floor not counted: give length and width, footprint or floor_area.");

  const gross = perimeter * i.wallHeight;
  const sized = i.windowCount !== undefined && i.windowW !== undefined && i.windowH !== undefined;
  let windows = i.windowArea ?? (i.windowPct !== undefined ? gross * i.windowPct / 100 : sized ? i.windowCount! * i.windowW! * i.windowH! : 0);
  if (i.windowArea === undefined && i.windowPct === undefined && !sized) notes.push("No windows given: the whole facade is treated as wall. Give window_pct, window_area or window_count with window_w and window_h.");
  if (windows > gross) { notes.push("Window area was larger than the facade and has been capped to it."); windows = gross; }

  const material = materialById(i.material);
  const targetU = i.targetU ?? TARGET_U.wall;
  const epsMm = i.mm ?? epsForTargetU(i.wallU, targetU, material.lambda);
  if (i.mm === undefined && epsMm === 0) notes.push(`The existing wall (U ${i.wallU}) already meets the target U ${targetU}; no EPS added.`);
  if (i.mm === undefined && epsMm >= LOGISTICS.maxMm && insulatedU(i.wallU, epsMm, material.lambda) > targetU) notes.push(`Even ${LOGISTICS.maxMm} mm does not reach the target U; consider a better board or a lower target.`);
  const afterU = insulatedU(i.wallU, epsMm, material.lambda);

  // EPS quantity with the calculator's own wall rules (net area, 5 % waste, pack and truck sizes).
  const q = quantities("wall", epsMm > 0 ? [{ materialId: material.id, mm: epsMm }] : [], {
    grossArea: gross, floorHeight: 0, balconies: 0, recessDepth: 0, perimeter,
    ...(sized && i.windowArea === undefined && i.windowPct === undefined
      ? { windowCount: i.windowCount!, windowW: i.windowW!, windowH: i.windowH! }
      : { windowCount: 0, windowW: 0, windowH: 0, openingArea: windows }),
  });
  const warmotechM = sized && i.windowArea === undefined && i.windowPct === undefined ? q.warmotechM : null;
  if (warmotechM === null) notes.push("Warmotech metres need window_count, window_w and window_h (outer sizes).");

  const wholeHouse = renovationEstimate([
    { area: q.area, beforeU: i.wallU, afterU },
    { area: windows, beforeU: i.windowU, afterU: i.windowUAfter ?? i.windowU },
    { area: roof, beforeU: i.roofU, afterU: i.roofUAfter ?? i.roofU },
    { area: floor, beforeU: i.floorU, afterU: i.floorUAfter ?? i.floorU, temperatureFactor: i.groundFactor },
  ], i.indoor, i.winter);

  return {
    house: { perimeterM: perimeter, grossFacadeM2: gross, windowAreaM2: windows, windowSharePercent: gross ? windows / gross * 100 : 0, netWallM2: q.area, roofM2: roof, floorM2: floor },
    wall: { beforeU: i.wallU, afterU, epsMm, epsMmFrom: i.mm === undefined ? "target_u" : "given", targetU, meetsTarget: afterU <= targetU + 1e-9 },
    eps: { m3: q.insulationM3, packs: q.packs, sheets: q.sheets, trucks: q.trucks, warmotechM },
    wholeHouse,
    notes,
  };
}

export const HOUSE_ASSUMPTIONS = { wasteFactor: WASTE_FACTOR, packM3: LOGISTICS.packM3, truckM3: TRUCK_M3, thicknessStepMm: LOGISTICS.stepMm, maxMm: LOGISTICS.maxMm };
