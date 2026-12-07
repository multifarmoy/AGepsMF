import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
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

function publicDb() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

async function assertSales(ctx: { supabase: any; userId: string }) {
  const { data } = await ctx.supabase.rpc("has_role", { _user_id: ctx.userId, _role: "sales" });
  if (!data) throw new Error("Forbidden");
}

const guideMeta = (slug: string, lang: EditLang) => {
  const g = GUIDES[slug]!;
  const t = lang === "et" ? g : g.translations?.[lang as "en" | "ru"];
  return { title: t?.title ?? "", description: t?.desc ?? "" };
};

export type PageOption = { key: string; group: string; label: string; langs: EditLang[]; edited: EditLang[]; editorHref?: string };

/** Grouped list of editable pages (built-in guides and staff pages). */
export const listEditablePages = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<PageOption[]> => {
    await assertSales(context);
    const { data: ov } = await context.supabase.from("content_overrides").select("page_key, lang");
    const edited = (k: string) => (ov ?? []).filter((o) => o.page_key === k).map((o) => o.lang as EditLang);
    const guides: PageOption[] = Object.entries(GUIDES).map(([slug, g]) => ({
      key: `guide:${slug}`, group: GROUP_GUIDES, label: g.title,
      langs: ["et" as EditLang, ...(Object.keys(g.translations ?? {}) as EditLang[])], edited: edited(`guide:${slug}`),
    })).sort((a, b) => a.label.localeCompare(b.label, "et"));
    const { data: cms } = await context.supabase.from("cms_pages").select("id, slug, content").order("sort_order");
    const pages: PageOption[] = (cms ?? []).map((r) => {
      const c = r.content as unknown as CmsContent;
      return { key: `cms:${r.id}`, group: GROUP_CMS, label: `${c.et?.title ?? r.slug} (/${r.slug})`, langs: CMS_LANGS.filter((l) => !!c[l]?.body), edited: [], editorHref: `/admin/lehed/${r.id}` };
    });
    return [...guides, ...pages];
  });

/** Search a word in every page's title, description and Markdown, in every language (saved edits win). */
export const searchContent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { q: string }) => z.object({ q: z.string().trim().min(2).max(100) }).parse(d))
  .handler(async ({ context, data }) => {
    await assertSales(context);
    const { data: ov } = await context.supabase.from("content_overrides").select("page_key, lang, title, description, body");
    const docs: SearchDoc[] = [];
    for (const [slug, g] of Object.entries(GUIDES)) {
      for (const lang of EDIT_LANGS) {
        const key = `guide:${slug}`;
        const o = (ov ?? []).find((x) => x.page_key === key && x.lang === lang);
        const body = o?.body || (await rawGuide(slug, lang));
        if (!body) continue;
        const m = guideMeta(slug, lang);
        docs.push({ key, group: GROUP_GUIDES, label: g.title, lang, title: o?.title || m.title, description: o?.description || m.description, body });
      }
    }
    const { data: cms } = await context.supabase.from("cms_pages").select("id, slug, content");
    for (const r of cms ?? []) {
      const c = r.content as unknown as CmsContent;
      for (const l of CMS_LANGS) {
        const t = c[l];
        if (t?.body) docs.push({ key: `cms:${r.id}`, group: GROUP_CMS, label: c.et?.title ?? r.slug, lang: l, title: t.title, description: t.description ?? t.lede ?? "", body: t.body });
      }
    }
    return searchDocs(docs, data.q).slice(0, 60);
  });

const keySchema = z.string().regex(/^guide:[a-z0-9-]+$/).refine((k) => Object.hasOwn(GUIDES, k.slice(6)), "Tundmatu leht");

/** Current text of a built-in page in one language: saved edit if any, otherwise the original file. */
export const getEditableText = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { key: string; lang: EditLang }) => z.object({ key: keySchema, lang: z.enum(EDIT_LANGS) }).parse(d))
  .handler(async ({ context, data }) => {
    await assertSales(context);
    const slug = data.key.slice(6);
    const { data: o } = await context.supabase.from("content_overrides").select("title, description, body, updated_at").eq("page_key", data.key).eq("lang", data.lang).maybeSingle();
    const original = { ...guideMeta(slug, data.lang), body: (await rawGuide(slug, data.lang)) ?? "" };
    return { original, current: o ? { title: o.title, description: o.description, body: o.body } : original, edited: !!o, updatedAt: o?.updated_at ?? null };
  });

export const saveEditableText = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { key: string; lang: EditLang; title: string; description: string; body: string }) =>
    z.object({ key: keySchema, lang: z.enum(EDIT_LANGS), title: z.string().trim().min(2).max(200), description: z.string().trim().max(600), body: z.string().trim().min(1).max(2_000_000) }).parse(d))
  .handler(async ({ context, data }) => {
    await assertSales(context);
    const { error } = await context.supabase.from("content_overrides").upsert({
      page_key: data.key, lang: data.lang, title: data.title, description: data.description, body: data.body, updated_at: new Date().toISOString(), updated_by: context.userId,
    });
    if (error) throw new Error("Salvestamine ebaõnnestus");
    return { ok: true };
  });

export const revertEditableText = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { key: string; lang: EditLang }) => z.object({ key: keySchema, lang: z.enum(EDIT_LANGS) }).parse(d))
  .handler(async ({ context, data }) => {
    await assertSales(context);
    const { error } = await context.supabase.from("content_overrides").delete().eq("page_key", data.key).eq("lang", data.lang);
    if (error) throw new Error("Taastamine ebaõnnestus");
    return { ok: true };
  });

export type GuideOverride = { title: string; description: string; html: string; toc: GuideTocItem[] };

/** Public: saved edits of one guide, compiled to safe HTML, per language. */
export const getGuideOverrides = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => z.object({ slug: z.string().max(80) }).parse(d))
  .handler(async ({ data }): Promise<Partial<Record<EditLang, GuideOverride>>> => {
    try {
      const { data: rows } = await publicDb().from("content_overrides").select("lang, title, description, body").eq("page_key", `guide:${data.slug}`);
      const out: Partial<Record<EditLang, GuideOverride>> = {};
      for (const r of rows ?? []) {
        const { html, toc } = compileGuide(r.body, { safe: true });
        out[r.lang as EditLang] = { title: r.title, description: r.description, html, toc };
      }
      return out;
    } catch {
      return {};
    }
  });
