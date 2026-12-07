import { describe, expect, it } from "vitest";
import { navigationMode, navigationParent } from "./Wayfinding";

describe("breadcrumb placement", () => {
  it("offers navigation on public main-menu pages", () => {
    for (const path of ["/products", "/resellers", "/kasulikku", "/documentation", "/kkk", "/kalkulaator", "/vordlus", "/uudised", "/kontakt", "/factory"]) {
      expect(navigationMode(path), path).toBe("breadcrumbs");
      expect(navigationParent(path), path).toBe("/");
    }
  });

  it("links child pages to their actual section", () => {
    for (const [path, parent] of [["/products/eps-60", "/products"], ["/kasulikku/mis-on-eps", "/kasulikku"], ["/lahendused/fassaadid", "/lahendused"], ["/uudised/too-kaik", "/uudised"], ["/kalkulaator/hoone", "/kalkulaator"], ["/andmed/estplast-eps", "/documentation"]]) {
      if (!path) throw new Error("Missing test path");
      expect(navigationMode(path), path).toBe("breadcrumbs");
      expect(navigationParent(path), path).toBe(parent);
    }
  });

  it("uses only a Products shortcut for standalone brand sections in every language", () => {
    for (const prefix of ["", "/en", "/ru", "/lv"]) for (const path of ["/warmotech", "/warmotech/pro", "/warmotech/optimaator", "/tooted/finnfoam", "/tooted/finnfoam/xps", "/tooted/finnfoam/pir/alk", "/tooted/finnfoam/pir/paigaldusjuhend"]) {
      expect(navigationMode(prefix + path)).toBe("brand");
      expect(navigationParent(prefix + path)).toBe("/products");
    }
  });

  it("leaves home, personal cards, staff and machine pages unchanged", () => {
    for (const path of ["/", "/en", "/kert", "/artis", "/auth", "/admin", "/admin/lehed", "/api/public/v1/envelope", "/kkk.md", "/avaleht-v2"]) {
      expect(navigationMode(path), path).toBe("none");
    }
  });
});
