import { describe, expect, it } from "vitest";
import { filterGuidesByGroup, GUIDE_GROUPS, usefulLinks } from "./kasulikku-links";

describe("Kasulikku material filters", () => {
  it("keeps Estplast EPS guidance under EPS and Warmotech out of it", () => {
    const hrefs = filterGuidesByGroup("eps").map((link) => link.href);
    expect(hrefs).toContain("/kasulikku/fassaadi-eps-valik");
    expect(hrefs).toContain("/kasulikku/eps-ja-xps-koormus-ja-soojustusnaitajad");
    expect(hrefs).not.toContain("/kasulikku/mis-on-warmotech");
    expect(hrefs).not.toContain("/tooted/finnfoam#ff-floor");
  });

  it("puts the EPS/XPS comparison under XPS", () => {
    expect(filterGuidesByGroup("xps").map((link) => link.href)).toContain("/kasulikku/eps-ja-xps-koormus-ja-soojustusnaitajad");
  });

  it("puts the low-slope roof guide under PIR", () => {
    expect(filterGuidesByGroup("pir").map((link) => link.href)).toContain("/kasulikku/ff-pir-katused");
  });

  it("puts Warmotech, FF-Floor and general topics under Other", () => {
    const hrefs = filterGuidesByGroup("other").map((link) => link.href);
    expect(hrefs).toContain("/kasulikku/mis-on-warmotech");
    expect(hrefs).toContain("/tooted/finnfoam#ff-floor");
    expect(hrefs).toContain("/kasulikku/energiatohususe-miinimumnouded-2013");
  });

  it("classifies every link and returns the complete list for All", () => {
    for (const link of usefulLinks) expect(link.groups.length, link.href).toBeGreaterThan(0);
    for (const link of usefulLinks) for (const group of link.groups) expect(GUIDE_GROUPS).toContain(group);
    expect(filterGuidesByGroup("all")).toEqual(usefulLinks);
  });
});
