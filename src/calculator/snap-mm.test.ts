import { describe, expect, it } from "vitest";
import { snapMm } from "./EnvelopeCalculator";

describe("required thickness snaps to a produced board size", () => {
  it("rounds up to the next size the product is made in", () => expect(snapMm(112, [50, 100, 150, 200])).toBe(150));
  it("keeps an exact size", () => expect(snapMm(100, [50, 100, 150])).toBe(100));
  it("uses the thickest board when the requirement is beyond the range", () => expect(snapMm(260, [50, 100, 150])).toBe(150));
});
