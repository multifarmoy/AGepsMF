import source from "./declaration-source.json";
import { declarationCopy } from "./declaration-copy";
import type { SiteLang } from "@/lib/lang-path";

/** Declarations of performance (DoP / toimivusdeklaratsioonid). Original PDFs remain unchanged. */
const files = import.meta.glob<{ url: string }>("../assets/dop/*.asset.json", { eager: true, import: "default" });
const url = (file: string) => {
  const hit = Object.entries(files).find(([p]) => p.endsWith(`/${file}.asset.json`));
  if (!hit) throw new Error(`Missing DoP file: ${file}`);
  return hit[1].url;
};

/** Product-named declarations, one per current Estplast EPS product page. */
export const PRODUCT_DOP: { slug: string; name: string; url: string }[] = [
  ["eps-60", "EPS 60"], ["eps-60-silver", "EPS 60 Silver"], ["eps-60-fassaad", "EPS 60 Fassaad"], ["eps-60-silver-fassaad", "EPS 60 Silver Fassaad"],
  ["eps-80", "EPS 80"], ["eps-100", "EPS 100"], ["eps-100-silver", "EPS 100 Silver"],
  ["eps-120-perimeeter-pluss", "EPS 120 Perimeeter Pluss"], ["eps-120-perimeeter-w", "EPS 120 Perimeeter W"],
  ["eps-150-perimeeter-pluss", "EPS 150 Perimeeter Pluss"], ["eps-200-perimeeter-pluss", "EPS 200 Perimeeter Pluss"],
  ["eps-200-perimeeter-w", "EPS 200 Perimeeter W"], ["eps-250-perimeeter-pluss", "EPS 250 Perimeeter Pluss"],
].map(([slug, name]) => {
  if (!slug || !name) throw new Error("Missing declaration product identity");
  return { slug, name, url: url(`Toimivusdeklaratsioon-${name.replace(/ /g, "-")}.pdf`) };
});

/** The numbered declaration list as published on the old certificates page (includes grades no longer on product pages). */
export const NUMBERED_DOP: { slug: string; name: string; url: string; file: string }[] = [
  "001_EPS_50", "002_EPS_60", "003_EPS_60_FASSAAD", "004_EPS_70_FASSAAD", "005_EPS_80", "006_EPS_100", "007_EPS_100_FASSAAD",
  "008_EPS_120_PERIMEETER", "009_EPS_200", "010_EPS_60_SILVER", "011_EPS_100_SILVER", "012_EPS_120_PERIMEETER_PLUSS",
  "013_EPS_150_PERIMEETER_PLUSS", "014_EPS_200_PERIMEETER_PLUSS", "EPS_250_PERIMEETER_PLUSS",
].map((k) => ({ slug: `nr-${k.toLowerCase().replace(/_/g, "-")}`, name: `TOIMIVUSDEKLARATSIOON ${k.replace(/_/g, " ")}`, url: url(`TOIMIVUSDEKLARATSIOON_${k}.pdf`), file: `TOIMIVUSDEKLARATSIOON_${k}.pdf` }));

export const dopFor = (slug: string) => PRODUCT_DOP.find((d) => d.slug === slug)?.url ?? null;

export interface Declaration {
  slug: string;
  name: string;
  url: string;
  file: string;
  productSlug: string | null;
  declaredName: string;
  number: string;
  signedAt: string;
  code: string;
  pages: number;
  text: string;
}

const sources: Record<string, Omit<Declaration, "slug" | "name" | "url" | "file" | "productSlug">> = source;
export const DECLARATIONS: Declaration[] = [
  ...PRODUCT_DOP.map((d) => ({ ...d, file: `Toimivusdeklaratsioon-${d.name.replace(/ /g, "-")}.pdf`, productSlug: d.slug })),
  ...NUMBERED_DOP.map((d) => ({ ...d, productSlug: null })),
].map((d) => {
  const original = sources[d.file];
  if (!original?.declaredName || !original.number) throw new Error(`Missing declaration identity: ${d.file}`);
  return { ...d, ...original };
});
export const declarationFor = (slug: string) => DECLARATIONS.find((d) => d.slug === slug) ?? null;
const localized = (origin: string, lang: SiteLang, path: string) => `${origin}${lang === "et" ? "" : `/${lang}`}${path}`;

export function declarationMarkdown(d: Declaration, origin: string, lang: SiteLang): string {
  const c = declarationCopy;
  return [`# ${c.title[lang]} — ${d.declaredName}`, "", `${c.number[lang]}: ${d.number}`, `${c.product[lang]}: ${d.declaredName}`, `${c.date[lang]}: ${d.signedAt || "–"}`, `${c.code[lang]}: ${d.code || "–"}`, "", `[${c.original[lang]}](${d.url.startsWith("/") ? origin + d.url : d.url})`, "", `HTML: ${localized(origin, lang, `/sertifikaadid/${d.slug}`)}`, "", ...(d.productSlug ? [`[${c.related[lang]}](${localized(origin, lang, `/products/${d.productSlug}`)})`, ""] : []), ...(d.text ? [`## ${c.text[lang]}`, "", d.text, ""] : [])].join("\n");
}

/** Plain Markdown copy of /sertifikaadid (absolute links, for AI assistants and crawlers). */
export function certificatesMarkdown(origin: string, lang: SiteLang = "et"): string {
  const abs = (u: string) => (u.startsWith("/") ? origin + u : u);
  return [
    `# Estplast — ${declarationCopy.all[lang]}`,
    "",
    declarationCopy.original[lang],
    "",
    `## ${declarationCopy.title[lang]}`,
    "",
    ...DECLARATIONS.map((d) => `- [${d.declaredName} · ${d.number}](${localized(origin, lang, `/sertifikaadid/${d.slug}`)}) — [PDF](${abs(d.url)})`),
    "",
    `HTML: ${localized(origin, lang, "/sertifikaadid")}`,
    "",
  ].join("\n");
}
