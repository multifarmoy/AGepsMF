import { describe, expect, it } from "vitest";
import { buildReportHtml, reportFilename } from "./report";

const base = {
  date: "2026-10-17", address: "Virtsu, Vanalinna tn 4 <x>", ehrCode: "120264797", sourceUrl: "https://inaadress.maaamet.ee", fetchedAt: "17.10.2026",
  lod2: "Kontrollimata", bim: "Kontrollimata", renovation: true,
  material: { name: "EPS Silver", lambda: 0.032 }, mm: 200,
  wallU: { before: 1.2, after: 0.15 }, windowU: { before: 2.7, after: 1, changed: true },
  areas: { netWall: 300, windows: 40, roof: 200, floor: 200, returns: 0 }, indoor: 21, winter: -3, groundFactor: 0.5,
  estimate: { area: 740, beforeU: 1, afterU: 0.4, beforeKw: 17.76, afterKw: 7.1, savedKw: 10.66, savedPercent: 60 },
};

describe("renovation report", () => {
  it("contains thickness, before/after U, saved kW and escapes the address", () => {
    const html = buildReportHtml(base);
    expect(html).toContain("200 mm");
    expect(html).toContain("0.032 W/mK");
    expect(html).toContain("10,66 kW");
    expect(html).toContain("&lt;x&gt;");
    expect(html).not.toContain("<x>");
  });
  it("omits before columns for new build", () => {
    const html = buildReportHtml({ ...base, renovation: false });
    expect(html).not.toContain("Sääst<b>");
  });
  it("records the selected wall stage in the document", () => {
    const html = buildReportHtml({ ...base, wallScope: "Tagasein 10 m" });
    expect(html).toContain("Soojustatavad seinad");
    expect(html).toContain("Tagasein 10 m");
  });
  it("builds a safe filename", () => {
    expect(reportFilename("Kõljala, Tähistaeva", "2026-10-17")).toBe("renoveerimisaruanne-koljala-tahistaeva-2026-10-17.html");
  });
});

