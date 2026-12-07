import { describe, expect, it } from "vitest";
import { packageDiscount } from "./campaign";

describe("sooja maja pakett", () => {
  it("gives no discount for two groups", () => {
    const r = packageDiscount({ vundament: 1000, sein: 1000 }, ["vundament", "sein"]);
    expect(r.active).toBe(false);
    expect(r.discount).toBe(0);
    expect(r.missing).toBe(1);
  });
  it("gives 10% off when three groups are ordered together", () => {
    const r = packageDiscount({ vundament: 1000, sein: 2000, katus: 1000 }, ["vundament", "sein", "katus"]);
    expect(r.discount).toBe(400);
    expect(r.total).toBe(3600);
  });
});
