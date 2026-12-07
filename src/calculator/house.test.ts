import { describe, expect, it } from "vitest";
import { houseInputSchema } from "@/lib/envelope.schema";
import { calculateHouse, epsForTargetU } from "./house.server";
import { insulatedU } from "./renovation.server";

const house = (extra: Record<string, unknown> = {}) => calculateHouse(houseInputSchema.parse({ length: 12, width: 9, wallHeight: 5, ...extra }));

describe("whole-house public estimate", () => {
  it("works out the facade, window share and net wall from the outline", () => {
    const r = house({ windowPct: 15 });
    expect(r.house.perimeterM).toBe(42);
    expect(r.house.grossFacadeM2).toBe(210);
    expect(r.house.windowAreaM2).toBeCloseTo(31.5, 6);
    expect(r.house.netWallM2).toBeCloseTo(178.5, 6);
    expect(r.house.roofM2).toBe(108);
    expect(r.house.floorM2).toBe(108);
  });
  it("sizes EPS to the wall target U in 10 mm steps", () => {
    // EPS Silver λ 0.032, wall U 1.2 → 0.17: 0.032 × (1/0.17 − 1/1.2) × 1000 = 161.6 mm → 170 mm
    expect(epsForTargetU(1.2, 0.17, 0.032)).toBe(170);
    const r = house({ windowPct: 15, wallU: 1.2, material: "epsSilver", targetU: 0.17 });
    expect(r.wall.epsMm).toBe(170);
    expect(r.wall.meetsTarget).toBe(true);
    expect(r.wall.afterU).toBeCloseTo(insulatedU(1.2, 170, 0.032), 9);
  });
  it("adds nothing when the wall already meets the target", () => {
    expect(house({ wallU: 0.15, targetU: 0.17 }).wall.epsMm).toBe(0);
  });
  it("counts EPS volume on the net wall with 5 % waste", () => {
    const r = house({ windowPct: 15, mm: 200 });
    expect(r.eps.m3).toBeCloseTo(178.5 * 0.2 * 1.05, 6);
    expect(r.eps.packs).toBe(Math.ceil((178.5 * 1.05) / 3.6)); // EPS 60 Fassaad 200 mm: 3.6 m² per pack
  });
  it("gives Warmotech metres only when window count and outer sizes are known", () => {
    expect(house({ windowPct: 15 }).eps.warmotechM).toBeNull();
    expect(house({ windowCount: 10, windowW: 1.2, windowH: 1.4 }).eps.warmotechM).toBeCloseTo(52, 6);
  });
  it("whole-house U is area-weighted over wall, windows, roof and ground floor", () => {
    const r = house({ windowPct: 15, mm: 200, wallU: 1.2, windowU: 2.7, roofU: 0.6, floorU: 0.5 });
    const wallAfter = insulatedU(1.2, 200, 0.032);
    const area = 178.5 + 31.5 + 108 + 108;
    expect(r.wholeHouse.area).toBeCloseTo(area, 6);
    expect(r.wholeHouse.beforeU).toBeCloseTo((178.5 * 1.2 + 31.5 * 2.7 + 108 * 0.6 + 108 * 0.5) / area, 9);
    expect(r.wholeHouse.afterU).toBeCloseTo((178.5 * wallAfter + 31.5 * 2.7 + 108 * 0.6 + 108 * 0.5) / area, 9);
    expect(r.wholeHouse.savedKw).toBeGreaterThan(0);
  });
  it("needs an outline: perimeter, or length and width", () => {
    expect(houseInputSchema.safeParse({ wallHeight: 5 }).success).toBe(false);
    expect(houseInputSchema.safeParse({ perimeter: 40 }).success).toBe(true);
  });
  it("accepts only insulation boards as the added material", () => {
    expect(houseInputSchema.safeParse({ perimeter: 40, material: "brick" }).success).toBe(false);
  });
});
