import { describe, expect, it } from "vitest";
import { insulatedU, renovationEstimate } from "./renovation.server";

describe("renovation transmission estimates", () => {
  it("adds selected EPS thickness to existing wall resistance", () => {
    expect(insulatedU(1, 200, 0.04)).toBeCloseTo(1 / 6, 8);
    expect(insulatedU(1, 0, 0.04)).toBe(1);
    expect(insulatedU(1, 100, 0.04)).toBeGreaterThan(insulatedU(1, 200, 0.04));
  });
  it("area-weights walls and replaced windows in whole-envelope U", () => {
    const r = renovationEstimate([{ area: 80, beforeU: 1, afterU: 0.2 }, { area: 20, beforeU: 2.5, afterU: 1 }], 20, -5);
    expect(r.beforeU).toBeCloseTo(1.3);
    expect(r.afterU).toBeCloseTo(0.36);
  });
  it("saved kW uses indoor minus winter median, not kWh", () => {
    const r = renovationEstimate([{ area: 100, beforeU: 1.3, afterU: 0.36 }], 20, -5);
    expect(r.beforeKw).toBeCloseTo(3.25);
    expect(r.afterKw).toBeCloseTo(0.9);
    expect(r.savedKw).toBeCloseTo(2.35);
    expect(r.savedPercent).toBeCloseTo(72.3076923);
  });
  it("floor ground correction affects power, not area-weighted U", () => {
    const r = renovationEstimate([{ area: 100, beforeU: 1, afterU: 0.5, temperatureFactor: 0.5 }], 20, 0);
    expect(r.beforeU).toBe(1);
    expect(r.savedKw).toBeCloseTo(0.5);
  });
  it("warmer outdoor temperature causes no heating transmission loss", () => {
    expect(renovationEstimate([{ area: 100, beforeU: 1, afterU: 0.5 }], 20, 25).savedKw).toBe(0);
    expect(renovationEstimate([], 20, -5).beforeU).toBe(0);
  });
});