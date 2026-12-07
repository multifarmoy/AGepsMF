import { describe, expect, it } from "vitest";
import { compareBoards, wallSection } from "./compare.server";
import { compareInputSchema } from "./schema";

describe("server comparison figures", () => {
  it("100 mm EPS 60 (λ 0.039) on the 85 m² example house at +23/−5 °C", () => {
    const r = compareBoards({ inside: 23, outside: -5, length: 10, width: 7, height: 2.5, boards: [{ slug: "eps-60", mm: 100 }] });
    expect(r.area).toBe(85);
    expect(r.rows[0].U).toBeCloseTo(1 / (0.17 + 0.1 / 0.039), 6);
    expect(r.rows[0].kw).toBeCloseTo(r.rows[0].U * 85 * 28 / 1000, 6);
    expect(r.reference.U).toBe(1.2);
  });
  it("uninsulated wall panel has no insulation layer", () => {
    const [a] = wallSection({ inside: 20, outside: -10, baseId: "sil250", panels: [{ slug: null, mm: 100 }] });
    expect(a.ins).toBe(0);
    expect(a.U).toBeCloseTo(1 / (0.17 + 0.25), 6);
  });
  it("rejects unknown boards and more than four columns", () => {
    expect(compareInputSchema.safeParse({ inside: 23, outside: -5, length: 10, width: 7, height: 2.5, boards: [{ slug: "nope", mm: 100 }] }).success).toBe(false);
    expect(compareInputSchema.safeParse({ inside: 23, outside: -5, length: 10, width: 7, height: 2.5, boards: Array(5).fill({ slug: "eps-60", mm: 100 }) }).success).toBe(false);
  });
  it("benchmark for a wall is the warmest facade board, at the first column's thickness", () => {
    const r = compareBoards({ inside: 23, outside: -5, length: 10, width: 7, height: 2.5, zone: "wall", boards: [{ slug: "eps-60", mm: 100 }] });
    expect(r.benchmark?.slug).toBe("eps-60-silver-fassaad");
    expect(r.benchmark?.mm).toBe(100);
    expect(r.benchmark?.U).toBeCloseTo(1 / (0.17 + 0.1 / 0.032), 6);
  });
  it("benchmark takes the thickness of the warmest pick, not the first column", () => {
    const r = compareBoards({ inside: 23, outside: -5, length: 10, width: 7, height: 2.5, zone: "wall", boards: [{ slug: "eps-60", mm: 50 }, { slug: "eps-100", mm: 150 }] });
    expect(r.benchmark?.mm).toBe(150);
  });
  it("benchmark for a plinth is the strongest, warmest perimeter board; none without a zone", () => {
    const r = compareBoards({ inside: 23, outside: -5, length: 10, width: 7, height: 0.6, zone: "plinth", boards: [{ slug: "eps-200-perimeeter-pluss", mm: 100 }] });
    expect(r.benchmark?.slug).toBe("eps-250-perimeeter-pluss");
    expect(compareBoards({ inside: 23, outside: -5, length: 10, width: 7, height: 2.5, boards: [{ slug: "eps-60", mm: 100 }] }).benchmark).toBeUndefined();
  });
});
