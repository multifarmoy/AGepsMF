import { describe, expect, it } from "vitest";
import { dxfTexts, parseLine, parseOpeningsTable, parseOpeningsText } from "./import-parse";

describe("pasted window lists", () => {
  it("reads label, size and quantity in the usual forms", () => {
    expect(parseLine("A1 1200x1400 4 tk")).toMatchObject({ label: "A1", width: 1200, height: 1400, qty: 4 });
    expect(parseLine("AK-3; 900 × 1 400; 2")).toMatchObject({ label: "AK-3", width: 900, height: 1400, qty: 2 });
    expect(parseLine("1200*1400*3")).toMatchObject({ width: 1200, height: 1400, qty: 3 });
    expect(parseLine("B1 120x140 2")).toMatchObject({ label: "B1", width: 1200, height: 1400, qty: 2, needsCheck: true });
    expect(parseLine("B2\t1000\t2100\t1")).toMatchObject({ label: "B2", width: 1000, height: 2100, qty: 1 });
  });
  it("converts metres and flags guessed centimetres", () => {
    expect(parseLine("1,2 x 1,4 m")).toMatchObject({ width: 1200, height: 1400 });
    expect(parseLine("120x140")).toMatchObject({ width: 1200, height: 1400, needsCheck: true, reason: "unit_cm" });
  });
  it("skips headings and notes without a size", () => {
    expect(parseOpeningsText("Aknad 1. korrus\nA1 1200x1400 2\nmärkus: värv valge")).toHaveLength(1);
  });
  it("uses a CSV header row", () => {
    const rows = parseOpeningsText("Tähis;Laius (mm);Kõrgus (mm);Kogus\nA1;1200;1400;4\nA2;900;1400;2");
    expect(rows).toEqual([{ label: "A1", width: 1200, height: 1400, qty: 4 }, { label: "A2", width: 900, height: 1400, qty: 2 }]);
  });
});

describe("spreadsheet and document tables", () => {
  it("finds the header below a title and reads metres from it", () => {
    const rows = parseOpeningsTable([["Objekt: Tamme 5"], [], ["Pos", "Width (m)", "Height (m)", "Qty"], ["W1", "1.2", "1.5", "3"]]);
    expect(rows).toEqual([{ label: "W1", width: 1200, height: 1500, qty: 3 }]);
  });
  it("reads a combined size column", () => {
    expect(parseOpeningsTable([["Nr", "Mõõt", "Tk"], ["1", "1190x1390", "5"]])).toEqual([{ label: "1", width: 1190, height: 1390, qty: 5 }]);
  });
});

describe("DXF drawings", () => {
  it("collects text entities", () => {
    expect(dxfTexts("0\nTEXT\n8\nA\n1\nA1 1200x1400\n0\nLINE\n1\nignored\n0\nMTEXT\n1\n{\\fArial;A2 900x1400}\n0\nEOF")).toEqual(["A1 1200x1400", "A2 900x1400"]);
  });
});
