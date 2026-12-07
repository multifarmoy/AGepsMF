import { describe, expect, it } from "vitest";
import coordinates from "./reseller-coordinates.json";

describe("reseller pin coordinates", () => {
  it("retains confirmed address points inside Estonia", () => {
    const points = Object.values(coordinates).filter((p) => p !== null);
    expect(points.length).toBe(30);
    for (const point of points) {
      expect(point.latitude).toBeGreaterThan(57.5);
      expect(point.latitude).toBeLessThan(60);
      expect(point.longitude).toBeGreaterThan(21);
      expect(point.longitude).toBeLessThan(29);
      expect(point.matchedAddress.length).toBeGreaterThan(10);
      expect(point.source).toBe("https://inaadress.maaamet.ee/inaadress/gazetteer");
    }
  });
  it("does not manufacture pins from ambiguous address matches", () => {
    expect(coordinates["Peterburi tee 64, Tallinn"]).toBeNull();
    expect(coordinates["Ahtme 117, Kohtla-Järve"]).toBeNull();
    expect(coordinates["Reinu tee 29a, Viljandi"]).toBeNull();
  });
});