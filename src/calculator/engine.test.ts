import { describe, expect, it } from "vitest";
import { netArea, quantities, requiredThickness, uValue } from "./engine.server";

const g = {
  grossArea: 100,
  windowCount: 10,
  windowW: 1.4,
  windowH: 1.4,
  balconies: 2,
  recessDepth: 1,
  floorHeight: 2.6,
  perimeter: 40,
};

describe("envelope engine", () => {
  it("U = 1 / (Rsi + d/λ + Rse) for a single EPS Silver 200 wall layer", () => {
    // Official EPS 60 Silver λD = 0.032, R = 0.13 + 0.2/0.032 + 0.04
    expect(uValue("wall", [{ materialId: "epsSilver", mm: 200 }])).toBeCloseTo(1 / 6.42, 4);
  });

  it("net wall area subtracts windows and adds 2 × 1 m balcony return walls", () => {
    // 100 - 10×1.96 + 2×2×1×2.6 = 90.8
    expect(netArea("wall", g)).toBeCloseTo(90.8, 5);
  });

  it("volume includes 5% waste; packs use the declared 0.72 m³ when the thickness is not in the pack table", () => {
    const q = quantities("wall", [{ materialId: "eps100", mm: 200 }], g);
    expect(q.insulationM3).toBeCloseTo(90.8 * 0.2 * 1.05, 5);
    expect(q.packs).toBe(Math.ceil((90.8 * 0.2 * 1.05) / 0.72));
  });

  it("packs and sheets follow the declared packaging of each product", () => {
    // EPS 60 Fassaad 200 mm: 600 × 1000 boards, 6 boards = 3.6 m² per pack
    const f = quantities("wall", [{ materialId: "eps60", mm: 200 }], g);
    expect(f.packs).toBe(Math.ceil((90.8 * 1.05) / 3.6));
    expect(f.sheets).toBe(Math.ceil((90.8 * 1.05) / 0.6));
    // EPS 150 Perimeeter Pluss 150 mm: 3 boards = 3.6 m² per pack
    expect(quantities("wall", [{ materialId: "eps150", mm: 150 }], g).packs).toBe(Math.ceil((90.8 * 1.05) / 3.6));
    // EPS 80 100 mm: 6 boards = 7.2 m² per pack
    expect(quantities("wall", [{ materialId: "eps80", mm: 100 }], g).packs).toBe(Math.ceil((90.8 * 1.05) / 7.2));
  });

  it("Warmotech profile length = window perimeters", () => {
    expect(quantities("wall", [], g).warmotechM).toBeCloseTo(56, 5);
  });

  it("aggregate openings deduct area without inventing window perimeters", () => {
    const aggregate = { ...g, openingArea: 25 };
    expect(netArea("wall", aggregate)).toBeCloseTo(85.4, 5);
    expect(quantities("wall", [], aggregate).warmotechM).toBe(0);
  });

  it("reverse mode rounds thickness up to 10 mm steps", () => {
    // Official EPS 100 λD 0.037: 0.037 × (1/0.17 − 0.17) → 220 mm
    expect(requiredThickness("wall", [{ materialId: "eps100", mm: 50 }], 0, 0.17)).toBe(220);
  });
});

describe("server answer for the layer view", () => {
  it("concrete 200 mm (R 0.1) + EPS 100 needs 210 mm for U 0.17", async () => {
    const { calculateLayers } = await import("./engine.server");
    const r = calculateLayers({ part: "wall", layers: [{ materialId: "concrete", mm: 200 }, { materialId: "eps100", mm: 50 }], geometry: g, targetU: 0.17 });
    expect(r.requiredMm).toBe(210); // 0.037 × (1/0.17 − 0.17 − 0.1) = 207.6 → 210
    expect(r.layerR).toHaveLength(2);
    expect(r.status).toBe("fail");
  });
  it("has no thickness suggestion without an insulation layer", async () => {
    const { calculateLayers } = await import("./engine.server");
    expect(calculateLayers({ part: "wall", layers: [{ materialId: "brick", mm: 250 }], geometry: g, targetU: 0.17 }).requiredMm).toBeNull();
  });
});
