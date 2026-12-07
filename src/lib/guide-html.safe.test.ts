import { describe, expect, it } from "vitest";
import { compileGuide } from "./guide-html";

describe("staff-edited guide HTML", () => {
  it("keeps guide figures and images", () => {
    const { html } = compileGuide('<figure class="guide-photo"><img src="/images/a.jpg" alt="A"><figcaption>Foto</figcaption></figure>', { safe: true });
    expect(html).toContain('<img src="/images/a.jpg" alt="A">');
    expect(html).toContain("<figcaption>");
  });
  it("drops scripts, event handlers and javascript urls", () => {
    const { html } = compileGuide('<script>alert(1)</script>\n\n<img src="javascript:alert(1)" onerror="x()">', { safe: true });
    expect(html).not.toContain("<script");
    expect(html).not.toContain("onerror");
    expect(html).not.toContain("javascript:");
  });
});
