import { describe, expect, it } from "vitest";
import { quantities } from "./engine.server";
import { rectangleSides } from "./geometry";

const g = { grossArea: 50, windowCount: 0, windowW: 0, windowH: 0, balconies: 0, recessDepth: 0, floorHeight: 2.6, perimeter: 36 };
it("EPS-only foundation adds no Finnfoam XPS line", () => {
  expect(quantities("foundation", [{ materialId: "eps200", mm: 150 }, { materialId: "concrete", mm: 200 }], g).frostXpsM2).toBe(0);
});
it("XPS foundation keeps the frost-protection line", () => {
  expect(quantities("foundation", [{ materialId: "xps", mm: 100 }], g).frostXpsM2).toBe(36);
});
it("address footprint fills four walls with the same perimeter", () => {
  expect(rectangleSides(36, 80)).toEqual({ length: 10, width: 8 });
});

import { quantities as q2, sheetCount } from "./engine.server";
describe("EPS sheet count", () => {
  it("counts 1000×1200 boards per layer incl. 5% waste", () => {
    expect(sheetCount(100, 1.2)).toBe(88); // 105 / 1.2 = 87.5 → 88
    const q = q2("roof", [{ materialId: "eps100", mm: 100 }, { materialId: "eps100", mm: 50 }], { grossArea: 100 } as never);
    expect(q.sheets).toBe(176);
  });
  it("leaves Finnfoam boards unknown", () => {
    expect(q2("roof", [{ materialId: "xps", mm: 100 }], { grossArea: 100 } as never).sheets).toBeNull();
  });
});
