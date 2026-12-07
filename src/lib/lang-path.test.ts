import { describe, expect, it } from "vitest";
import { canonicalLang, langHead, langPath, languageSitemap, pageLangs, splitLangPath } from "@/lib/lang-path";

describe("language addresses", () => {
  it("reads the language from the address prefix; no prefix is Estonian", () => {
    expect(splitLangPath("/ru/kkk")).toEqual({ lang: "ru", path: "/kkk" });
    expect(splitLangPath("/lv")).toEqual({ lang: "lv", path: "/" });
    expect(splitLangPath("/en/products/eps-60?x=1")).toEqual({ lang: "en", path: "/products/eps-60?x=1" });
    expect(splitLangPath("/kontakt")).toEqual({ lang: "et", path: "/kontakt" });
    expect(splitLangPath("/russia")).toEqual({ lang: "et", path: "/russia" });
  });

  it("builds addresses in the site order ET (plain), LV, RU, EN", () => {
    expect(langPath("et", "/kkk")).toBe("/kkk");
    expect(langPath("lv", "/")).toBe("/lv");
    expect(langPath("ru", "/tooted/finnfoam")).toBe("/ru/tooted/finnfoam");
    expect(pageLangs("/products")).toEqual(["et", "ru", "lv", "en"]);
  });

  it("offers Latvian only where the page is translated into Latvian", () => {
    expect(pageLangs("/factory")).toEqual(["et", "ru", "en"]);
    expect(canonicalLang("lv", ["et", "ru", "en"])).toBe("en");
  });

  it("indexes solutions and Finnfoam products in ET, LV, RU and EN", () => {
    for (const path of ["/lahendused/fassaadid", "/lahendused/tehnovorgud", "/lahendused/plaatvundament", "/tooted/finnfoam", "/tooted/finnfoam/l-plokk-lbs-plaatvundamendile", "/products/eps-100-silver"]) {
      expect(pageLangs(path)).toEqual(["et", "ru", "lv", "en"]);
      expect(langHead(path, "lv").links).toContainEqual({ rel: "canonical", href: `https://estplastdemo.lovable.app/lv${path}` });
    }
  });

  it("points untranslated guide articles back to the Estonian original", () => {
    expect(pageLangs("/kasulikku/mis-on-eps")).toEqual(["et", "ru", "en"]);
    expect(pageLangs("/kasulikku/mis-on-finnfoam")).toEqual(["et", "ru"]);
    expect(pageLangs("/kasulikku/fassaadide-hingamise-arvutus")).toEqual(["et"]);
    expect(langHead("/kasulikku/fassaadide-hingamise-arvutus", "ru").links).toEqual([{ rel: "canonical", href: "https://estplastdemo.lovable.app/kasulikku/fassaadide-hingamise-arvutus" }]);
  });

  it("keeps staff tools and salesperson cards out of the language versions", () => {
    expect(pageLangs("/admin/hero")).toBeNull();
    expect(pageLangs("/kert")).toBeNull();
    expect(pageLangs("/artis")).toBeNull();
  });

  it("lists the other-language addresses in the language sitemap", () => {
    const xml = languageSitemap("<loc>https://estplastdemo.lovable.app/kkk</loc><loc>https://estplastdemo.lovable.app/kert</loc>");
    expect(xml).toContain("<loc>https://estplastdemo.lovable.app/ru/kkk</loc>");
    expect(xml).toContain("<loc>https://estplastdemo.lovable.app/en/kkk</loc>");
    expect(xml).not.toContain("/lv/kkk");
    expect(xml).not.toContain("/kert</loc>");
  });
});
