import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { RESERVED_SLUGS, pickCms, renderCmsMarkdown, slugProblem, type CmsContent } from "@/lib/cms";

const page = (o: Partial<CmsContent>): CmsContent => ({ et: { title: "Pealkiri", lede: "", description: "", body: "Tekst" }, ...o });

describe("staff pages", () => {
  it("cannot take the address of any existing page", () => {
    const firstSegments = readdirSync("src/routes")
      .filter((f) => !f.startsWith("_") && !f.startsWith("$") && !f.startsWith("[.") && f !== "README.md")
      .map((f) => f.replace(/\.tsx?$/, "").replace(/\[\.\]/g, ".").split(/[._]/)[0].toLowerCase())
      .filter((s) => s && s !== "index");
    for (const s of firstSegments) expect(RESERVED_SLUGS.has(s), s).toBe(true);
    expect(slugProblem("kontakt")).not.toBeNull();
    expect(slugProblem("est")).not.toBeNull();
  });

  it("accepts plain lowercase addresses and rejects others", () => {
    expect(slugProblem("hinnakiri-2027")).toBeNull();
    expect(slugProblem("Hinnakiri")).not.toBeNull();
    expect(slugProblem("a/b")).not.toBeNull();
    expect(slugProblem("leht.md")).not.toBeNull();
  });

  it("never runs HTML or javascript links typed into a page", () => {
    const html = renderCmsMarkdown('<script>alert(1)</script>\n\n[x](javascript:alert(1)) ![p](javascript:1)');
    expect(html).not.toContain("<script");
    expect(html).not.toContain("javascript:");
  });

  it("shows Latvian, then English, then Estonian", () => {
    const en = { title: "Title", lede: "", description: "", body: "Text" };
    expect(pickCms(page({ en }), "lv").lang).toBe("en");
    expect(pickCms(page({}), "lv").lang).toBe("et");
    expect(pickCms(page({ en }), "ru").lang).toBe("et");
  });
});
