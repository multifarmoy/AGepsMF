import { describe, expect, it } from "vitest";
import { content } from "@/content/content";
import { CARD_NAV, cardHref, cardList, initialCardLang, teamCards } from "@/content/team-cards";

describe("salesperson landing pages", () => {
  it("use the same phone and e-mail as the team list in every language", () => {
    for (const lang of ["et", "en", "ru"] as const) {
      for (const card of cardList) {
        const row = content[lang].sellersPage.contacts.items.find((i) => i.name === `${card.firstName} ${card.lastName}`);
        expect(row, `${card.slug} ${lang}`).toBeDefined();
        expect(row!.phone).toBe(card.phone);
        expect(row!.email).toBe(card.email);
      }
    }
  });

  it("Artis opens in Latvian whatever the site language; Kert follows the site language", () => {
    expect(initialCardLang(teamCards.artis, "et")).toBe("lv");
    expect(initialCardLang(teamCards.artis, "en")).toBe("lv");
    expect(initialCardLang(teamCards.kert, "ru")).toBe("ru");
  });

  it("Artis offers Latvian first, Russian second and English — no Estonian", () => {
    expect(teamCards.artis.langs).toEqual(["lv", "ru", "en"]);
    expect(teamCards.artis.text.et).toBeUndefined();
  });

  it("WhatsApp stays hidden on both cards until the salespeople confirm it", () => {
    for (const card of cardList) expect(card.whatsapp, card.slug).toBe(false);
  });

  it("every card language has all seven side-menu items", () => {
    for (const card of cardList) for (const l of card.langs) {
      expect(card.text[l], `${card.slug} ${l}`).toBeDefined();
      expect(card.text[l]!.nav).toHaveLength(7);
    }
  });

  it("sends card links to the site in the language picked on the card", () => {
    expect(cardHref("ru", "/products")).toBe("/ru/products");
    expect(cardHref("en", "/")).toBe("/en");
    expect(cardHref("lv", "/kontakt?kellele=artis")).toBe("/lv/kontakt?kellele=artis");
    expect(cardHref("et", "/kontakt?kellele=kert")).toBe("/kontakt?kellele=kert");
    expect(CARD_NAV.map((p) => cardHref("ru", p))).toContain("/ru/kontakt");
  });
});
