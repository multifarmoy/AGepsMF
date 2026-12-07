// Server-only envelope rules (EN ISO 6946 simplified). Pages receive results through the host's Calculator callbacks.
import { LOGISTICS, TARGET_U, materialById, type Layer, type PartId } from "./data";
import type { Geometry, LayersInput, LayersResult, Quantities, Status } from "./calc";

export type { Geometry, Quantities, Status } from "./calc";

export const SURFACE: Record<PartId, { rsi: number; rse: number }> = {
  wall: { rsi: 0.13, rse: 0.04 },
  roof: { rsi: 0.1, rse: 0.04 },
  floor: { rsi: 0.17, rse: 0 }, // on ground: no external surface resistance
  foundation: { rsi: 0.13, rse: 0 },
};
export const WASTE_FACTOR = 0.05;
export const TRUCK_M3 = 85; // verify semi-trailer capacity

export function layerR(layer: Layer): number {
  return layer.mm / 1000 / materialById(layer.materialId).lambda;
}

export function uValue(part: PartId, layers: Layer[]): number {
  const { rsi, rse } = SURFACE[part];
  const rt = rsi + rse + layers.reduce((s, l) => s + layerR(l), 0);
  return 1 / rt;
}

export function uStatus(part: PartId, u: number): Status {
  const t = TARGET_U[part];
  if (u <= t) return "ok";
  if (u <= t * 1.15) return "close";
  return "fail";
}

/** Thickness (mm) of layer `index` needed to reach targetU, rounded up to production step. */
export function requiredThickness(part: PartId, layers: Layer[], index: number, targetU: number): number {
  const { rsi, rse } = SURFACE[part];
  const other = layers.reduce((s, l, i) => (i === index ? s : s + layerR(l)), 0);
  const lambda = materialById(layers[index].materialId).lambda;
  const d = lambda * (1 / targetU - rsi - rse - other) * 1000;
  const step = LOGISTICS.stepMm;
  return Math.min(LOGISTICS.maxMm, Math.max(LOGISTICS.minMm, Math.ceil(d / step) * step));
}


/** Boards per layer incl. waste; null when the board size is not declared. */
export function sheetCount(area: number, sheetM2: number | undefined): number | null {
  if (!sheetM2 || !Number.isFinite(area)) return null;
  return Math.ceil((area * (1 + WASTE_FACTOR)) / sheetM2);
}

export function netArea(part: PartId, g: Geometry): number {
  if (part !== "wall") return Math.max(0, g.grossArea);
  const windows = g.openingArea ?? g.windowCount * g.windowW * g.windowH;
  const recess = g.balconies * 2 * g.recessDepth * g.floorHeight;
  return Math.max(0, g.grossArea - windows + recess);
}


/** Packs from the declared packaging per product and thickness; otherwise from the declared m³ per pack. */
export function packCount(area: number, layers: { materialId: string; mm: number; m3: number }[]) {
  let byTable = 0, loose = 0;
  for (const l of layers) {
    const m = materialById(l.materialId), row = m.packs?.[l.mm];
    if (row && Number.isFinite(area)) byTable += Math.ceil((area * (1 + WASTE_FACTOR)) / row.m2);
    else loose += l.m3 / (m.packM3 ?? LOGISTICS.packM3);
  }
  return byTable + Math.ceil(loose);
}

export function quantities(part: PartId, layers: Layer[], g: Geometry): Quantities {
  const area = netArea(part, g);
  const byMaterial = layers
    .filter((l) => materialById(l.materialId).insulation)
    .map((l) => ({
      materialId: l.materialId,
      mm: l.mm,
      m3: area * (l.mm / 1000) * (1 + WASTE_FACTOR),
      sheets: sheetCount(area, materialById(l.materialId).sheetM2),
    }));
  const insulationM3 = byMaterial.reduce((s, b) => s + b.m3, 0);
  const trucks = insulationM3 / TRUCK_M3;
  return {
    area,
    insulationM3,
    packs: packCount(area, byMaterial),
    sheets: byMaterial.some((b) => b.sheets !== null) ? byMaterial.reduce((s, b) => s + (b.sheets ?? 0), 0) : null,
    trucks,
    truckPct: (trucks - Math.floor(trucks)) * 100,
    warmotechM: part === "wall" && g.openingArea === undefined ? g.windowCount * 2 * (g.windowW + g.windowH) : 0,
    frostXpsM2: part === "foundation" && layers.some((l) => l.materialId === "xps") ? g.perimeter * 1.0 : 0,
    byMaterial,
  };
}

/** Everything the layer view shows, in one answer. */
export function calculateLayers({ part, layers, geometry, targetU }: LayersInput): LayersResult {
  const u = uValue(part, layers);
  const first = layers.findIndex((l) => materialById(l.materialId).insulation);
  return {
    u,
    status: uStatus(part, u),
    layerR: layers.map(layerR),
    quantities: quantities(part, layers, geometry),
    requiredMm: first >= 0 && targetU > 0 ? requiredThickness(part, layers, first, targetU) : null,
    assumptions: { wasteFactor: WASTE_FACTOR, packM3: LOGISTICS.packM3, truckM3: TRUCK_M3, rsi: SURFACE[part].rsi, rse: SURFACE[part].rse },
  };
}
