import { describe, expect, it } from "vitest";
import { facadePhotoCount, windowTotals } from "./windows";
describe("imagery planning", () => {
  it("centres one photo on a facade shorter than 20 m", () => expect(facadePhotoCount(19)).toBe(1));
  it("uses one photo per 20 m for longer facades", () => expect(facadePhotoCount(45)).toBe(3));
  it("tightens coverage to 10 m on narrow streets", () => expect(facadePhotoCount(25, true)).toBe(3));
  it("applies only reviewed included openings", () => expect(windowTotals([{ id: "1", kind: "window", width: 1.4, height: 1.4, included: true, confidence: "low" }, { id: "2", kind: "door", width: 1, height: 2, included: false, confidence: "low" }]).area).toBeCloseTo(1.96));
});