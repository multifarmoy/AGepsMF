import { describe, expect, it } from "vitest";
import { parsePicks, startColumns } from "./compare-link";

describe("comparison links", () => {
  it("opens the boards and thicknesses a guide asks for", () => {
    expect(parsePicks("eps-60-fassaad:150,eps-60-silver-fassaad:150")).toEqual([
      { slug: "eps-60-fassaad", mm: 150 },
      { slug: "eps-60-silver-fassaad", mm: 150 },
    ]);
  });
  it("snaps a thickness the board is not made in to the nearest one it is", () => {
    expect(parsePicks("eps-60:120,eps-100:30")).toEqual([{ slug: "eps-60", mm: 100 }, { slug: "eps-100", mm: 25 }]);
  });
  it("needs at least two known boards", () => {
    expect(parsePicks("eps-60:100")).toBeNull();
    expect(parsePicks("nope:100,eps-60:100")).toBeNull();
    expect(parsePicks("eps-60:100,eps-60:150")).toBeNull();
  });
  it("shows as many columns as the link names, filling the rest with defaults", () => {
    const s = startColumns(parsePicks("eps-60-silver-fassaad:200,eps-60-fassaad:200,eps-100:150"));
    expect(s.n).toBe(3);
    expect(s.cols).toHaveLength(4);
    expect(s.cols.slice(0, 3)).toEqual(["eps-60-silver-fassaad", "eps-60-fassaad", "eps-100"]);
    expect(s.thk.slice(0, 3)).toEqual([200, 200, 150]);
  });
});
