import { describe, expect, it } from "vitest";
import { isPerimeter, PLINTH_H } from "./compare-link";
import { compareBoards } from "./thermal/compare.server";

describe("foundation boards in the comparison", () => {
  it("perimeter boards are recognised, facade boards are not", () => {
    expect(isPerimeter("eps-200-perimeeter-pluss")).toBe(true);
    expect(isPerimeter("eps-60-silver-fassaad")).toBe(false);
  });
  it("plinth example is 0.5–1 m high, so the 10 × 7 house gives a 34 m strip, not the 85 m² wall", () => {
    expect(PLINTH_H).toBeGreaterThanOrEqual(0.5);
    expect(PLINTH_H).toBeLessThanOrEqual(1);
    const r = compareBoards({ inside: 23, outside: -5, length: 10, width: 7, height: PLINTH_H, boards: [{ slug: "eps-150-perimeeter-pluss", mm: 100 }] });
    expect(r.area).toBeCloseTo(34 * PLINTH_H, 6);
  });
});
