import { describe, expect, it } from "vitest";
import { averageEurPerKWh, heatingKW, wallArea } from "./physics.server";
describe("heating need and electricity price", () => {
  it("holding +23 °C at −5 °C through an 85 m² wall with U 0.5 needs 1.19 kW", () =>
    expect(heatingKW(0.5, wallArea(10, 7, 2.5), 23, -5)).toBeCloseTo(1.19, 5));
  it("Nord Pool €/MWh average becomes €/kWh", () => expect(averageEurPerKWh([60, 80, 100])).toBeCloseTo(0.08, 6));
  it("no price points gives no average", () => expect(averageEurPerKWh([])).toBeNull());
});
