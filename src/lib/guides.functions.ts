export { GUIDES, type GuideMeta, type GuideLang, type GuideSlug } from "@/content/guides-meta";
import { GUIDES, type GuideLang } from "@/content/guides-meta";

/** Plain-text Markdown view (served inline by Caddy) and downloadable .md file. */
export const guideMarkdownView = (slug: string, lang?: GuideLang) => `/kasulikku/${slug}${lang ? `.${lang}` : ""}.md`;
export const guideMarkdownFile = (slug: string, lang?: GuideLang) => `/kasulikku/${slug}${lang ? `.${lang}` : ""}.md`;

const files = import.meta.glob<{ html: string; source: string | null; toc: { id: string; text: string; level: 2 | 3 }[] }>(
  "/src/content/kasulikku/*.md", { query: "?guide-html", import: "default" },
);

export async function getGuide(slug: string) {
  const load = files[`/src/content/kasulikku/${slug}.md`];
  if (!Object.hasOwn(GUIDES, slug) || !load) throw new Error("Unknown guide");
  return load();
}

/** Estonian original plus every translation listed in GUIDES, compiled at build time. */
export async function getGuideAllLangs(slug: string) {
  const et = await getGuide(slug);
  const langs = Object.keys(GUIDES[slug].translations ?? {}) as GuideLang[];
  const translated: Partial<Record<GuideLang, Awaited<ReturnType<typeof getGuide>>>> = {};
  for (const l of langs) {
    const load = files[`/src/content/kasulikku/${slug}.${l}.md`];
    if (load) translated[l] = await load();
  }
  return { et, translated };
}
