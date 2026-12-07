import intros from "./product-intros.json";

/**
 * Extra datasheet rows (EN test methods) and buyer-guide intros for the Estplast EPS product pages.
 * Values are copied as printed on the Estplast data sheets; null = the data sheet does not print it (shown as "–", never guessed).
 */
export type ProductTech = { bending: number; water: string | null; mu: string | null; fire: "E" };
export const PRODUCT_TECH: Record<string, ProductTech> = {
  "eps-60": { bending: 100, water: "< 3", mu: null, fire: "E" },
  "eps-60-silver": { bending: 100, water: "< 3", mu: null, fire: "E" },
  "eps-60-fassaad": { bending: 100, water: "< 3", mu: "20–40", fire: "E" },
  "eps-60-silver-fassaad": { bending: 100, water: "< 3", mu: "20–40", fire: "E" },
  "eps-80": { bending: 125, water: "< 3", mu: null, fire: "E" },
  "eps-100": { bending: 150, water: "< 3", mu: null, fire: "E" },
  "eps-100-silver": { bending: 150, water: null, mu: null, fire: "E" },
  "eps-120-perimeeter-pluss": { bending: 170, water: null, mu: null, fire: "E" },
  "eps-120-perimeeter-w": { bending: 170, water: "< 1,5", mu: null, fire: "E" },
  "eps-150-perimeeter-pluss": { bending: 200, water: "< 1,5", mu: null, fire: "E" },
  "eps-200-perimeeter-pluss": { bending: 250, water: "< 1,5", mu: null, fire: "E" },
  "eps-200-perimeeter-w": { bending: 250, water: "< 1,5", mu: null, fire: "E" },
  "eps-250-perimeeter-pluss": { bending: 350, water: "< 1", mu: null, fire: "E" },
};

type L4 = { et: string; en: string; ru: string; lv: string };
type Intro = L4 & { vs: (L4 & { slug: string })[] };
const INTROS = intros as Record<string, Intro>;

/** Source-backed buyer-guide introduction in the visitor's language. */
export function productIntro(slug: string, lang: string): string | null {
  const i = INTROS[slug];
  if (!i) return null;
  return lang === "et" || lang === "en" || lang === "ru" || lang === "lv" ? i[lang] : null;
}

/** Closest alternatives with the translated, sourced one-line difference. */
export function similarProducts(slug: string): Intro["vs"] {
  return INTROS[slug]?.vs ?? [];
}
