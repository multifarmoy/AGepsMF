// Server-only: the same wall and target U with different boards. Combines the layer rules (thickness, U,
// quantities) with the renovation transmission estimate; no new physics.
import { materialById } from "./data";
import type { BoardOption, BoardsInput, BoardsResult } from "./calc";
import { netArea, quantities, requiredThickness, uValue } from "./engine.server";
import { renovationEstimate } from "./renovation.server";

export function compareWallBoards(i: BoardsInput): BoardsResult {
  const isInsulation = (id: string) => materialById(id).insulation;
  const base = i.layers.filter((l) => !isInsulation(l.materialId));
  const at = Math.max(0, i.layers.findIndex((l) => isInsulation(l.materialId)));
  const hasInsulation = i.layers.some((l) => isInsulation(l.materialId));
  const beforeU = uValue("wall", base);
  const area = netArea("wall", i.geometry);
  const before = renovationEstimate([{ area, beforeU, afterU: beforeU }], i.indoor, i.winter);
  const ids = [...new Set(i.boards)].filter((id) => materialById(id).id === id && isInsulation(id));
  const rows: BoardOption[] = ids.map((materialId) => {
    // The board goes where the wall's insulation is (outside, under the render); a wall without one gets it outermost.
    const layers = hasInsulation ? i.layers.map((l, k) => (k === at ? { materialId, mm: l.mm } : l)) : [{ materialId, mm: 100 }, ...i.layers];
    const mm = requiredThickness("wall", layers, at, i.targetU);
    const final = layers.map((l, k) => (k === at ? { ...l, mm } : l));
    const u = uValue("wall", final);
    const q = quantities("wall", final, i.geometry);
    const est = renovationEstimate([{ area, beforeU, afterU: u }], i.indoor, i.winter);
    return { materialId, mm, u, meetsTarget: u <= i.targetU + 1e-9, m3: q.insulationM3, packs: q.packs, sheets: q.sheets, trucks: q.trucks, afterKw: est.afterKw, savedPercent: est.savedPercent };
  });
  return { area, beforeU, beforeKw: before.beforeKw, rows };
}
