import { z } from "zod";
import { pb, assertSales, pbEscape } from "./pb";
import { GUIDES } from "./guides.functions";
import { compileGuide, type GuideTocItem } from "./guide-html";
import { searchDocs, stripFrontMatter, type SearchDoc } from "./content-search";
import { CMS_LANGS, type CmsContent } from "./cms";

export const EDIT_LANGS = ["et", "en", "ru", "lv"] as const;
export type EditLang = (typeof EDIT_LANGS)[number];
export const GROUP_GUIDES = "Kasulikku juhendid ja artiklid";
export const GROUP_CMS = "Töötajate lehed";

const rawFiles = import.meta.glob<string>("/src/content/kasulikku/*.md", { query: "?raw", import: "default" });

async function rawGuide(slug: string, lang: EditLang): Promise<string | null> {
  const load = rawFiles[`/src/content/kasulikku/${slug}${lang === "et" ? "" : `.${lang}`}.md`];
  return load ? stripFrontMatter(await load()) : null;
}

const guideMeta = (slug: string, lang: EditLang) => {
  const g = GUIDES[slug]!;
  const t = lang === "et" ? g : g.translations?.[lang as "en" | "ru" | "lv"];
  return { title: t?.title ?? "", description: t?.desc ?? "" };
};

export type PageOption = { key: string; group: string; label: string; langs: EditLang[]; edited: EditLang[]; editorHref?: string };

/** Grouped list of editable pages (built-in guides and staff pages). */
export async function listEditablePages(): Promise<PageOption[]> {
  assertSales();
  const [ov, cms] = await Promise.all([
    pb.collection("texts").getFullList({ fields: "page_key,lang" }).catch(() => []),
    pb.collection("pages").getFullList({ sort: "sort_order", fields: "id,slug,content" }).catch(() => []),
  ]);

  const edited = (k: string) =>
    ov.filter((o) => o.page_key === k).map((o) => o.lang as EditLang);

  const guides: PageOption[] = Object.entries(GUIDES)
    .map(([slug, g]) => ({
      key: `guide:${slug}`,
      group: GROUP_GUIDES,
      label: g.title,
      langs: ["et" as EditLang, ...(Object.keys(g.translations ?? {}) as EditLang[])],
      edited: edited(`guide:${slug}`),
    }))
    .sort((a, b) => a.label.localeCompare(b.label, "et"));

  const pages: PageOption[] = cms.map((r) => {
    const c = (r.content ?? {}) as CmsContent;
    return {
      key: `cms:${r.id}`,
      group: GROUP_CMS,
      label: `${c.et?.title ?? r.slug} (/${r.slug})`,
      langs: CMS_LANGS.filter((l) => !!c[l]?.body || !!c[l]?.sections?.length),
      edited: [],
      editorHref: `/admin/lehed/${r.id}`,
    };
  });

  return [...guides, ...pages];
}

/** Search a word in every page's title, description and Markdown, in every language (saved edits win). */
export async function searchContent(input: { q: string } | { data: { q: string } }) {
  assertSales();
  const rawQ = "data" in input ? input.data.q : input.q;
  const { q } = z.object({ q: z.string().trim().min(2).max(100) }).parse({ q: rawQ });

  const [ov, cms] = await Promise.all([
    pb.collection("texts").getFullList().catch(() => []),
    pb.collection("pages").getFullList({ fields: "id,slug,content" }).catch(() => []),
  ]);

  const docs: SearchDoc[] = [];
  for (const [slug, g] of Object.entries(GUIDES)) {
    for (const lang of EDIT_LANGS) {
      const key = `guide:${slug}`;
      const o = ov.find((x) => x.page_key === key && x.lang === lang);
      const body = (o?.body as string | undefined) || (await rawGuide(slug, lang));
      if (!body) continue;
      const m = guideMeta(slug, lang);
      docs.push({
        key,
        group: GROUP_GUIDES,
        label: g.title,
        lang,
        title: (o?.title as string | undefined) || m.title,
        description: (o?.description as string | undefined) || m.description,
        body,
      });
    }
  }
  for (const r of cms) {
    const c = (r.content ?? {}) as CmsContent;
    for (const l of CMS_LANGS) {
      const t = c[l];
      if (t?.body) {
        docs.push({
          key: `cms:${r.id}`,
          group: GROUP_CMS,
          label: c.et?.title ?? String(r.slug),
          lang: l,
          title: t.title,
          description: t.description ?? t.lede ?? "",
          body: t.body,
        });
      }
    }
  }
  return searchDocs(docs, q).slice(0, 60);
}

const keySchema = z.string().regex(/^guide:[a-z0-9-]+$/).refine((k) => Object.hasOwn(GUIDES, k.slice(6)), "Tundmatu leht");

/** Current text of a built-in guide in one language: saved PocketBase edit if any, otherwise original file. */
export async function getEditableText(input: { key: string; lang: EditLang } | { data: { key: string; lang: EditLang } }) {
  assertSales();
  const data = z.object({ key: keySchema, lang: z.enum(EDIT_LANGS) }).parse("data" in input ? input.data : input);
  const slug = data.key.slice(6);
  const o = await pb
    .collection("texts")
    .getFirstListItem(`page_key = "${pbEscape(data.key)}" && lang = "${data.lang}"`)
    .catch(() => null);
  const original = { ...guideMeta(slug, data.lang), body: (await rawGuide(slug, data.lang)) ?? "" };
  return {
    original,
    current: o ? { title: String(o.title ?? ""), description: String(o.description ?? ""), body: String(o.body ?? "") } : original,
    edited: !!o,
    updatedAt: o ? String(o.updated ?? "") : null,
  };
}

export async function saveEditableText(
  input:
    | { key: string; lang: EditLang; title: string; description: string; body: string }
    | { data: { key: string; lang: EditLang; title: string; description: string; body: string } },
) {
  const user = assertSales();
  const data = z
    .object({
      key: keySchema,
      lang: z.enum(EDIT_LANGS),
      title: z.string().trim().min(2).max(200),
      description: z.string().trim().max(600),
      body: z.string().trim().min(1).max(2_000_000),
    })
    .parse("data" in input ? input.data : input);

  const existing = await pb
    .collection("texts")
    .getFirstListItem(`page_key = "${pbEscape(data.key)}" && lang = "${data.lang}"`)
    .catch(() => null);

  const payload = {
    page_key: data.key,
    lang: data.lang,
    title: data.title,
    description: data.description,
    body: data.body,
    updated_by: user.id,
  };

  if (existing) await pb.collection("texts").update(existing.id, payload);
  else await pb.collection("texts").create(payload);
  return { ok: true };
}

export async function revertEditableText(input: { key: string; lang: EditLang } | { data: { key: string; lang: EditLang } }) {
  assertSales();
  const data = z.object({ key: keySchema, lang: z.enum(EDIT_LANGS) }).parse("data" in input ? input.data : input);
  const existing = await pb
    .collection("texts")
    .getFirstListItem(`page_key = "${pbEscape(data.key)}" && lang = "${data.lang}"`)
    .catch(() => null);
  if (existing) await pb.collection("texts").delete(existing.id);
  return { ok: true };
}

export type GuideOverride = { title: string; description: string; html: string; toc: GuideTocItem[] };

/** Public: saved edits of one guide from PocketBase `texts`, compiled to safe HTML per language. */
export async function getGuideOverrides(
  input: { slug: string } | { data: { slug: string } },
): Promise<Partial<Record<EditLang, GuideOverride>>> {
  const { slug } = "data" in input ? input.data : input;
  try {
    const clean = z.string().max(80).parse(slug);
    const rows = await pb.collection("texts").getFullList({
      filter: `page_key = "guide:${pbEscape(clean)}"`,
    });
    const out: Partial<Record<EditLang, GuideOverride>> = {};
    for (const r of rows) {
      const { html, toc } = compileGuide(String(r.body ?? ""), { safe: true });
      out[r.lang as EditLang] = {
        title: String(r.title ?? ""),
        description: String(r.description ?? ""),
        html,
        toc,
      };
    }
    return out;
  } catch {
    return {};
  }
}
