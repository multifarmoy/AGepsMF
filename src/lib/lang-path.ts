// Language in the address: Estonian pages live at the plain path, other languages under /lv, /ru and /en.
// The router strips the prefix before matching routes and adds it back to every link, so one route file serves
// all four languages and crawlers get each language as its own server-rendered URL.
import { GUIDES } from "../content/guides-meta";
import { isLvPath } from "./lv-paths";

const envSite =
  (typeof import.meta !== "undefined" && (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_SITE_URL) ||
  (typeof process !== "undefined" ? process.env?.VITE_SITE_URL : undefined);

export const SITE = (envSite || "https://estplast.ee").replace(/\/+$/, "");
/** Site language order everywhere (switchers, builtLangs too): ET, RU, LV, EN. */
export const SITE_LANGS = ["et", "ru", "lv", "en"] as const;
export type SiteLang = (typeof SITE_LANGS)[number];
const PREFIXED: SiteLang[] = ["lv", "ru", "en"];

export const isSiteLang = (v: unknown): v is SiteLang => typeof v === "string" && (SITE_LANGS as readonly string[]).includes(v);

/** "/ru/kkk?x=1" → { lang: "ru", path: "/kkk?x=1" }; "/kkk" → { lang: "et", path: "/kkk" }. */
export function splitLangPath(href: string): { lang: SiteLang; path: string } {
  const m = /^\/(lv|ru|en)(?=\/|\?|#|$)(.*)$/.exec(href);
  if (!m) return { lang: "et", path: href || "/" };
  const rest = m[2];
  return { lang: m[1] as SiteLang, path: rest === "" || /^[?#]/.test(rest) ? `/${rest}` : rest };
}

/** Public address of an internal path in a language: langPath("ru", "/kkk") → "/ru/kkk", langPath("ru", "/") → "/ru". */
export function langPath(lang: SiteLang, path: string): string {
  if (lang === "et" || !PREFIXED.includes(lang)) return path;
  if (path === "/" ) return `/${lang}`;
  if (/^\/[?#]/.test(path)) return `/${lang}${path.slice(1)}`;
  return `/${lang}${path}`;
}

/** Addresses that never carry a language: staff tools, sign-in, APIs and machine files. */
export const isUnlocalized = (pathname: string) =>
  /^\/(admin|auth|api|_serverFn|sales|uudised-kiirpost)(\/|$)/.test(pathname) || /\.(md|xml|txt|json|pdf)$/.test(pathname);

/** Salesperson cards choose their own language and are not language versions of each other. */
const CARD_PATHS = /^\/(kert|artis)\/?$/;
/** Pages whose body exists only in Estonian. */
const ET_ONLY = /^\/(sooja-maja-pakett|andmed\/[^/]+|tooted\/finnfoam\/pir\/paigaldusjuhend|tooted\/finnfoam\/vundamendivormid)\/?$/;

/**
 * Languages a page really exists in (its text is translated, not a fallback), or null when the page is not a
 * public language-versioned page. Latvian follows the list of fully translated pages; guides follow their translations.
 */
export function pageLangs(pathname: string): SiteLang[] | null {
  const p = pathname.split(/[?#]/)[0] || "/";
  if (isUnlocalized(p) || CARD_PATHS.test(p) || /^\/(brand|brand-demo|demo)/.test(p)) return null;
  if (ET_ONLY.test(p)) return ["et"];
  const guide = /^\/kasulikku\/([^/]+)\/?$/.exec(p);
  if (guide) {
    const g = GUIDES[guide[1]];
    if (!g) return null;
    const tr = Object.keys(g.translations ?? {}) as SiteLang[];
    return SITE_LANGS.filter((l) => l === "et" || tr.includes(l));
  }
  // Solution articles have complete source-backed translations in all four languages.
  const sol = /^\/lahendused\/([^/]+)\/?$/.exec(p);
  if (sol) return [...SITE_LANGS];
  if (/^\/kalkulaator\/hoone-v2\/?$/.test(p)) return null;
  return SITE_LANGS.filter((l) => l !== "lv" || isLvPath(p));
}

/** Language used for the canonical address when a page has no real version in the visitor's language. */
export function canonicalLang(lang: SiteLang, langs: SiteLang[]): SiteLang {
  if (langs.includes(lang)) return lang;
  if (lang === "lv" && langs.includes("en")) return "en";
  return "et";
}

const OG_LOCALE: Record<SiteLang, string> = { et: "et_EE", lv: "lv_LV", ru: "ru_RU", en: "en_GB" };

/** canonical, hreflang alternates (+ x-default) and og:url/og:locale for one page. */
export function langHead(pathname: string, lang: SiteLang) {
  const langs = pageLangs(pathname);
  if (!langs) return { meta: [] as { property: string; content: string }[], links: [] as Record<string, string>[] };
  const url = (l: SiteLang) => `${SITE}${langPath(l, pathname)}`;
  const canon = canonicalLang(lang, langs);
  return {
    meta: [
      { property: "og:url", content: url(canon) },
      { property: "og:locale", content: OG_LOCALE[canon] },
      ...langs.filter((l) => l !== canon).map((l) => ({ property: "og:locale:alternate", content: OG_LOCALE[l] })),
    ],
    links: [
      { rel: "canonical", href: url(canon) },
      ...(langs.length > 1 ? [...langs.map((l) => ({ rel: "alternate", hrefLang: l, href: url(l) })), { rel: "alternate", hrefLang: "x-default", href: url("et") }] : []),
    ],
  };
}

/** Title/description in the page language for head(): Latvian falls back to English when not written. */
type TD = readonly [title: string, description: string];
export function seoMeta(lang: SiteLang, t: { et: TD; en: TD; ru: TD; lv?: TD }) {
  const [title, description] = (lang === "lv" && t.lv) || t[lang === "lv" ? "en" : lang];
  return [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
  ];
}

/**
 * Language sitemap: every page of the main (Estonian) sitemap in each language it really exists in,
 * with hreflang alternates, so search engines find /lv, /ru and /en addresses without following links.
 */
export function languageSitemap(etSitemapXml: string): string {
  const paths = [...etSitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE, "") || "/");
  const entries: string[] = [];
  for (const path of paths) {
    const langs = pageLangs(path);
    if (!langs || langs.length < 2) continue;
    const alts = langs.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${langPath(l, path)}"/>`).join("\n")
      + `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${path}"/>`;
    for (const l of langs) if (l !== "et") entries.push(`  <url>\n    <loc>${SITE}${langPath(l, path)}</loc>\n${alts}\n  </url>`);
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join("\n")}\n</urlset>\n`;
}
