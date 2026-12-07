import { expect, it } from "vitest";
import { ALL_WALLS, wallSummary } from "./SimpleEstimate";

it("saved-image line names the selected walls with short titles and their metres", () => {
  const d = { length: 10, width: 8, height: 5.5 };
  expect(wallSummary(d, ALL_WALLS, 11)).toBe(
    "Valitud mõõdud: (ees 10 m, taga 10 m, vasak 8 m, parem 8 m) × kõrgus 5,5 m · aknad 11%",
  );
  expect(wallSummary(d, { ...ALL_WALLS, front: false, right: false }, 11)).toBe(
    "Valitud mõõdud: (taga 10 m, vasak 8 m) × kõrgus 5,5 m · aknad 11%",
  );
  expect(wallSummary(d, { front: false, back: false, left: false, right: false }, 15)).toBe(
    "Valitud mõõdud: (—) × kõrgus 5,5 m · aknad 15%",
  );
});
