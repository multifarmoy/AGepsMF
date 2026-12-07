import { describe, expect, it } from "vitest";
import { VAT_PCT, bomTotals } from "./pricing";

describe("project BOM pricing", () => {
  it("Estonian VAT is 24%", () => expect(VAT_PCT).toBe(24));
  it("adds 24% VAT to the priced net total", () => {
    const t = bomTotals([{ id: "a", name: "EPS", qty: 10, unit: "m³", price: 100 }, { id: "b", name: "Transport", qty: 1, unit: "tk", price: 250 }]);
    expect([t.net, t.vat, t.total]).toEqual([1250, 300, 1550]);
  });
  it("unpriced lines count as zero", () => {
    expect(bomTotals([{ id: "a", name: "EPS", qty: 10, unit: "m³", price: NaN }]).total).toBe(0);
  });
});
