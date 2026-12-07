import { expect, it } from "vitest";
import { MATERIALS, PRESETS, materialById, shortName } from "./data";

it("preset constructions omit plaster layers", () => {
  for (const presets of Object.values(PRESETS)) {
    for (const preset of presets) {
      expect(preset.layers.map((layer) => layer.materialId)).not.toContain("render");
    }
  }
  expect(PRESETS.wall.find((preset) => preset.id === "block")?.layers).toEqual([
    { materialId: "epsSilver", mm: 200 },
    { materialId: "block", mm: 250 },
  ]);
  expect(PRESETS.wall.find((preset) => preset.id === "brick")?.layers).toEqual([
    { materialId: "eps80", mm: 150 },
    { materialId: "brick", mm: 380 },
  ]);
});

// The cross-section bar names each layer, so every material needs a short label.
it("every material has a short cross-section label", () => {
  for (const m of MATERIALS) {
    expect(shortName(m.id).length).toBeGreaterThan(0);
    expect(shortName(m.id).length).toBeLessThanOrEqual(11);
  }
  expect(shortName("epsSilver")).toBe("EPS Silver");
  expect(shortName("block")).toBe("Gaasbetoon");
});

for (const [id, lambda] of [["eps60", 0.039], ["eps80", 0.038], ["eps100", 0.037], ["eps120", 0.035], ["eps150", 0.034], ["eps200", 0.033], ["epsSilver", 0.032]] as const) {
  it(`${id} matches Estplast's published declared lambda`, () => {
    expect(materialById(id).lambda).toBe(lambda);
    expect(materialById(id).verify).not.toBe(true);
  });
}

// The site is Estplast's own, so the foundation view must lead with Estplast's perimeter board.
it("foundation view opens on EPS 200 Perimeeter Pluss, not Finnfoam", () => {
  const first = PRESETS.foundation[0];
  if (!first) throw new Error("foundation presets missing");
  const insulation = first.layers.filter((l) => materialById(l.materialId).insulation);
  expect(insulation.length).toBe(1);
  const only = insulation[0];
  if (!only) throw new Error("foundation preset has no insulation layer");
  expect(materialById(only.materialId).name).toBe("EPS 200 Perimeeter Pluss");
  expect(materialById(only.materialId).brand).toBe("Estplast");
  expect(only.mm).toBe(150);
});

// Finnfoam stays selectable — it is a cross-sell, just no longer the default.
it("Finnfoam XPS remains selectable for the foundation", () => {
  expect(
    PRESETS.foundation.some((p) => p.layers.some((l) => materialById(l.materialId).brand === "Finnfoam")),
  ).toBe(true);
});

import { test as linkTest, expect as linkExpect } from "vitest";
import { MATERIALS as LINKED } from "./data";
linkTest("EPS declarations link to this site's product pages, not the old site", () => {
  for (const m of LINKED.filter((x) => x.brand === "Estplast")) linkExpect(m.sourceUrl).toMatch(/^\/products\/eps-/);
});
