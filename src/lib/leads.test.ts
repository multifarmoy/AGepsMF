import { describe, expect, it } from "vitest";
import { LEAD_STATUSES, LEAD_LABELS, leadsCsv } from "./leads";
describe("sales lifecycle", () => {
  it("has exactly the five requested statuses", () => { expect(LEAD_STATUSES.map((s) => LEAD_LABELS[s])).toEqual(["New", "Contacted", "Quoted", "Won", "Lost"]); });
  it("exports the calculation and escapes spreadsheet formulas", () => {
    const csv = leadsCsv([{ id: "1", created_at: "2026-10-18", name: '=HYPERLINK("evil")', email: "builder@example.com", phone: "+3725100494", delivery_location: "Maardu", note: "a,b", status: "quoted", source: "calculator", calculation_summary: "EPS 200 mm\nU 1.2 → 0.15" }]);
    expect(csv).toContain("'=HYPERLINK"); expect(csv).toContain("EPS 200 mm\nU 1.2 → 0.15"); expect(csv).toContain('"a,b"'); expect(csv).toContain('"quoted"');
  });
});