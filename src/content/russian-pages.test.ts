import { describe, expect, it } from "vitest";
import { faqMarkdown, faqPagePath, localizedFaq } from "@/content/faq";
import { finnfoamXps } from "@/content/finnfoam-xps";
import { finnfoamXpsSpecs } from "@/content/finnfoam-xps-specs";

describe("Russian pages for search engines and AI assistants", () => {
  it("points the Russian FAQ copy at its own Russian page", () => {
    expect(faqPagePath("ru")).toBe("/ru/kkk");
    expect(faqMarkdown(localizedFaq("ru"), "ru")).toContain("https://estplastdemo.lovable.app/ru/kkk");
  });

  it("keeps Finnfoam FI values exactly as the maker publishes them, with a declaration per class", () => {
    const fi = finnfoamXpsSpecs["sirge-servaga"];
    expect(fi.map((c) => c.name)).toEqual(["FI-300", "FI-400", "FI-500", "FI-700"]);
    expect(fi[0].rows.lambdaD?.value).toBe("0,034-0,038");
    expect(fi[0].rows.cs30?.code).toBe("CS(10/Y)250");
    expect(fi.every((c) => c.dopUrl?.startsWith("https://finnfoam.ee/"))).toBe(true);
  });

  it("has technical data for every board page except the L-block, which the maker page does not tabulate", () => {
    const missing = finnfoamXps.filter((p) => !finnfoamXpsSpecs[p.slug]?.length).map((p) => p.slug);
    expect(missing).toEqual(["l-plokk-lbs-plaatvundamendile"]);
  });
});
