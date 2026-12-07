import { expect, it } from "vitest";
import { buildingOpeningArea, facadeArea, polygonMetrics, rectangularWalls, selectedWallLength, windowShareArea } from "./geometry";
it("uses actual metre-based footprint, not bounding box", () => {
  expect(polygonMetrics([[0, 0], [20, 0], [20, 10], [0, 10], [0, 0]])).toEqual({ area: 200, perimeter: 60 });
});
it("simple view facade is the four walls of the house", () => {
  expect(facadeArea(10, 8, 5.5)).toBe(198);
});

it("window share of the facade becomes the opening area that is left uninsulated", () => {
  expect(windowShareArea(198, 15)).toBe(29.7);
  expect(windowShareArea(200, 0)).toBe(0);
});

it("keeps an entered percentage proportional when the selected facade changes", () => {
  expect(windowShareArea(198, 20)).toBe(39.6);
  expect(windowShareArea(300, 20)).toBe(60);
  expect(windowShareArea(198, 20) / 198 * 100).toBe(20);
});

it("defaults missing opening area to 12% and follows selected facade dimensions", () => {
  expect(buildingOpeningArea(198, null)).toBe(23.76);
  expect(buildingOpeningArea(300, null)).toBe(36);
  expect(buildingOpeningArea(55, null)).toBe(6.6);
});

it("retains entered or scanned opening area instead of the 12% fallback", () => {
  expect(buildingOpeningArea(198, 18.5)).toBe(18.5);
  expect(buildingOpeningArea(300, 18.5)).toBe(18.5);
});

it("distinguishes explicitly entered zero from a cleared opening area", () => {
  expect(buildingOpeningArea(198, 0)).toBe(0);
  expect(buildingOpeningArea(198, null)).toBe(23.76);
});

it("starts with four selected walls and calculates only the faces chosen for this stage", () => {
  const walls = rectangularWalls(10, 8);
  expect(selectedWallLength(walls)).toBe(36);
  expect(selectedWallLength(walls.map((wall) => wall.id === "back" ? wall : { ...wall, included: false }))).toBe(10);
  expect(selectedWallLength(walls.map((wall) => ({ ...wall, included: false })))).toBe(0);
});

it("supports any number of custom wall segments for L-shaped and partial projects", () => {
  const walls = rectangularWalls(12, 6).map((wall, index) => ({ ...wall, id: `segment-${index}`, length: [12, 4, 8, 10][index]! }));
  expect(selectedWallLength(walls)).toBe(34);
  expect(selectedWallLength([walls[0]!, walls[2]!])).toBe(20);
});
