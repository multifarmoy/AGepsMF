import { describe, expect, it } from "vitest";
import { SOLUTIONS, solutionsFor } from "./solutions";
import { productCatalogue } from "./product-specs";
import { PRODUCT_TECH, similarProducts } from "./product-extra";
import { PRODUCT_DOP, dopFor } from "./certificates";

const slugs = new Set(productCatalogue.map((p) => p.slug));
describe("products ↔ solutions ↔ certificates", () => {
  it("every solution names only real products, and links back from them", () => {
    for (const s of SOLUTIONS) for (const p of s.products) { expect(slugs.has(p), p).toBe(true); expect(solutionsFor(p).map((x) => x.slug)).toContain(s.slug); }
  });
  it("similar products point at real product pages", () => {
    for (const p of productCatalogue) for (const v of similarProducts(p.slug)) expect(slugs.has(v.slug), `${p.slug} → ${v.slug}`).toBe(true);
  });
  it("every product has datasheet extras and its own DoP", () => {
    for (const p of productCatalogue) { expect(PRODUCT_TECH[p.slug], p.slug).toBeDefined(); expect(dopFor(p.slug), p.slug).toMatch(/\.pdf$/); }
    expect(PRODUCT_DOP).toHaveLength(productCatalogue.length);
  });
});
