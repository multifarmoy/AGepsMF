import { expect, it } from "vitest";
import { ALL_WALLS, simpleFacade } from "./SimpleEstimate";
it("quick calculator counts only the ticked walls", () => {
  const d = { length: 10, width: 8, height: 5.5 };
  expect(simpleFacade(d, ALL_WALLS)).toBe(198);
  expect(simpleFacade(d, { ...ALL_WALLS, left: false })).toBe(154);
  expect(simpleFacade(d, { front: false, back: false, left: false, right: false })).toBe(0);
});
