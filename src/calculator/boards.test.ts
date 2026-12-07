import { describe, expect, it } from "vitest";
import { compareWallBoards } from "./boards.server";
import { PRESETS, materialById } from "./data";
import { uValue } from "./engine.server";

const geometry = { grossArea: 198, windowCount: 0, windowW: 0, windowH: 0, balconies: 0, recessDepth: 0, floorHeight: 2.6, perimeter: 36, openingArea: 29.7 };
const stone = PRESETS.wall.find((p) => p.id === "brick")!.layers;

describe("comparing boards on the same house", () => {
  const r = compareWallBoards({ layers: stone, geometry, targetU: 0.17, boards: ["epsSilver", "eps60", "eps80", "eps100"], indoor: 21, winter: -3 });
  it("every board reaches the target with its own thickness", () => {
    for (const row of r.rows) expect(row.u).toBeLessThanOrEqual(0.17);
  });
  it("Silver (λ 0.032) needs a thinner layer than white EPS 60 (λ 0.039)", () => {
    const mm = (id: string) => r.rows.find((x) => x.materialId === id)!.mm;
    expect(mm("epsSilver")).toBeLessThan(mm("eps60"));
  });
  it("keeps the rest of the wall and the facade area the same for every board", () => {
    expect(r.area).toBeCloseTo(198 - 29.7, 6);
    expect(new Set(r.rows.map((x) => Math.round(x.afterKw * 1000) <= Math.round(r.beforeKw * 1000))).size).toBe(1);
  });
  it("ignores ids that are not insulation boards", () => {
    expect(compareWallBoards({ layers: stone, geometry, targetU: 0.17, boards: ["brick", "eps60"], indoor: 21, winter: -3 }).rows.map((x) => x.materialId)).toEqual(["eps60"]);
  });
});

describe("uninsulated timber-frame renovation preset", () => {
  const timber = PRESETS.wall.find((p) => p.id === "timber")!.layers;
  const existing = timber.filter((layer) => !materialById(layer.materialId).insulation);

  it("uses a 150 mm timber structure without existing mineral wool, giving U ≈ 0.75", () => {
    expect(existing).toEqual([{ materialId: "timber", mm: 150 }]);
    expect(uValue("wall", existing)).toBeCloseTo(0.755, 3);
  });

  it("recommends 150 mm Silver and 180 mm EPS 60 for target U ≤ 0.17", () => {
    const result = compareWallBoards({ layers: timber, geometry, targetU: 0.17, boards: ["epsSilver", "eps60"], indoor: 21, winter: -3 });
    expect(result.rows.find((row) => row.materialId === "epsSilver")?.mm).toBe(150);
    expect(result.rows.find((row) => row.materialId === "eps60")?.mm).toBe(180);
  });
});
