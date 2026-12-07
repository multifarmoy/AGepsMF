import { describe, expect, it } from "vitest";
import { DECLARATIONS, PRODUCT_DOP, NUMBERED_DOP, declarationFor, declarationMarkdown, certificatesMarkdown } from "./certificates";

describe("dedicated declaration documents", () => {
  it("provides a document for every hosted product and numbered PDF", () => {
    expect(DECLARATIONS).toHaveLength(28);
    expect(new Set(DECLARATIONS.map((d) => d.slug)).size).toBe(28);
    for (const d of [...PRODUCT_DOP, ...NUMBERED_DOP]) expect(declarationFor(d.slug)?.url).toBe(d.url);
    expect(declarationFor("unknown-document")).toBeNull();
  });
  it("uses the PDF identity when a filename names a different product", () => {
    expect(declarationFor("nr-002-eps-60")?.declaredName).toBe("EPS 60 SILVER");
    expect(declarationFor("eps-200-perimeeter-w")?.declaredName).toBe("EPS 200 Perimeeter Pluss");
    expect(declarationFor("eps-120-perimeeter-w")?.declaredName).toBe("EPS 120 Perimeeter Pluss/EPS 120 Perimeeter W");
  });
  it("keeps declaration links distinct from product links in every language", () => {
    const d = declarationFor("eps-60");
    if (!d) throw new Error("EPS 60 declaration missing");
    for (const lang of ["et", "en", "ru", "lv"] as const) {
      const prefix = lang === "et" ? "" : `/${lang}`;
      const markdown = declarationMarkdown(d, "https://example.com", lang);
      expect(markdown).toContain(`HTML: https://example.com${prefix}/sertifikaadid/eps-60`);
      expect(markdown).toContain(`https://example.com${prefix}/products/eps-60`);
      expect(markdown).toContain("002-CPR-01.02.2016");
      expect(certificatesMarkdown("https://example.com", lang)).toContain(`${prefix}/sertifikaadid/eps-60`);
    }
  });
});