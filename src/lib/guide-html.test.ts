import { describe, expect, it } from "vitest";
import { compileGuide } from "./guide-html";

const doc = (body: string) => `---\ntitle: "Test"\nsource_url: https://example.com/a.pdf\n---\n\n${body}`;

describe("compileGuide", () => {
  it("gives every section heading an anchor and lists h2/h3 in the table of contents", () => {
    const { html, toc } = compileGuide(doc("## Üldinfo\n\ntext\n\n### Tootja andmed\n\nmore\n\n## Üldinfo\n"));
    expect(toc.map((t) => t.id)).toEqual(["uldinfo", "tootja-andmed", "uldinfo-2"]);
    expect(html).toContain('<h2 id="uldinfo">');
  });

  it("turns a 'Table:' line into the table caption inside a scroll wrapper", () => {
    const { html } = compileGuide(doc("Table: R-values\n\n| a | b |\n| --- | --- |\n| 1 | 2 |\n"));
    expect(html).toContain('<div class="guide-table-scroll" role="region" tabindex="0" aria-label="R-values"><table><caption>R-values</caption>');
  });

  it("drops an all-empty header row from key/value tables", () => {
    const { html } = compileGuide(doc("| | |\n| --- | --- |\n| Manufacturer | Estplast |\n"));
    expect(html).not.toContain("<thead>");
  });
});
