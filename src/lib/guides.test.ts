import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GUIDES } from "./guides.functions";
import { faqItems, faqMarkdown, faqTranslations, localizedFaq } from "@/content/faq";

describe("guide Markdown copies", () => {
  it("publishes EPS history in Estonian, English, Russian and Latvian", () => {
    const history = GUIDES["eps-history"];
    expect(history?.lang).toBe("et");
    expect(Object.keys(history?.translations ?? {}).sort()).toEqual(["en", "lv", "ru"]);
  });

  it("serves the same Markdown for download as the page is built from", () => {
    for (const slug of Object.keys(GUIDES)) {
      const src = readFileSync(`src/content/kasulikku/${slug}.md`, "utf8");
      const pub = readFileSync(`public/kasulikku/${slug}.md`, "utf8");
      expect(pub, slug).toBe(src);
      for (const lang of Object.keys(GUIDES[slug].translations ?? {})) {
        const tSrc = readFileSync(`src/content/kasulikku/${slug}.${lang}.md`, "utf8");
        expect(readFileSync(`public/kasulikku/${slug}.${lang}.md`, "utf8"), `${slug}.${lang}`).toBe(tSrc);
      }
    }
  });

  it("translations keep every photo of the Estonian original", () => {
    for (const slug of Object.keys(GUIDES)) {
      const imgs = (t: string) => [...t.matchAll(/<img src="([^"]+)"/g)].map((m) => m[1]);
      const et = imgs(readFileSync(`src/content/kasulikku/${slug}.md`, "utf8"));
      for (const lang of Object.keys(GUIDES[slug].translations ?? {})) {
        expect(imgs(readFileSync(`src/content/kasulikku/${slug}.${lang}.md`, "utf8")), `${slug}.${lang}`).toEqual(et);
      }
    }
  });

  it("keeps Kert Prants untranslated in every Russian guide", () => {
    for (const slug of Object.keys(GUIDES)) {
      if (!Object.keys(GUIDES[slug].translations ?? {}).includes("ru")) continue;
      const et = readFileSync(`src/content/kasulikku/${slug}.md`, "utf8");
      if (!et.includes("Kert Prants")) continue;
      const ru = readFileSync(`src/content/kasulikku/${slug}.ru.md`, "utf8");
      expect(ru, slug).toContain("Kert Prants");
      expect(ru, slug).not.toContain("Керт");
    }
  });
});

describe("FAQ Markdown", () => {
  it("contains every FAQ question as its own heading", () => {
    const md = faqMarkdown();
    for (const i of faqItems) expect(md).toContain(`## ${i.q}\n\n${i.a}`);
  });
});

describe("FAQ Markdown per language", () => {
  it("English and Russian copies contain every translated question and answer", () => {
    for (const lang of ["en", "ru"] as const) {
      const md = faqMarkdown(localizedFaq(lang), lang);
      for (const t of faqTranslations[lang]) expect(md, lang).toContain(`## ${t.q}\n\n${t.a}`);
      expect(md).not.toContain(faqItems[1].q);
    }
  });
});

describe("FAQ translations", () => {
  it("have an English and Russian version of every question, in the same order", () => {
    expect(faqTranslations.en).toHaveLength(faqItems.length);
    expect(faqTranslations.ru).toHaveLength(faqItems.length);
    faqItems.forEach((f, i) => {
      expect(Boolean(faqTranslations.en[i].more)).toBe(Boolean(f.more));
      expect(Boolean(faqTranslations.ru[i].more)).toBe(Boolean(f.more));
    });
  });
});
