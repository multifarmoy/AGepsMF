import { describe, expect, it } from "vitest";
import { uValue, surfaceTempInside, heatLossW, wallArea, profile } from "./physics.server";
describe("wall physics", () => {
  it("U of 100 mm EPS 60 (λ 0.039) alone ≈ 0.366", () => expect(uValue([{ mm: 100, lambda: 0.039 }])).toBeCloseTo(0.3657, 3));
  it("box wall area 10×7×2.5 = 85 m²", () => expect(wallArea(10, 7, 2.5)).toBe(85));
  it("heat loss = U·A·ΔT", () => expect(heatLossW(0.5, 100, 20, -10)).toBe(1500));
  it("inside surface temp", () => expect(surfaceTempInside(1, 20, -10)).toBeCloseTo(16.1, 5));
  it("profile ends at outside surface temp", () => {
    const t = profile([{ mm: 250, lambda: 1 }, { mm: 100, lambda: 0.032 }], 20, -10);
    expect(t.at(-1)!).toBeCloseTo(-10 + uValue([{ mm: 250, lambda: 1 }, { mm: 100, lambda: 0.032 }]) * 30 * 0.04, 5);
  });
});
