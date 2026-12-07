import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { CMS_LANGS, cmsSaveSchema, hasLang, renderCmsMarkdown, type CmsContent, type CmsLang } from "./cms";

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

export type PublicCmsPage = {
  slug: string;
  heroImage: string | null;
  updatedAt: string;
  content: CmsContent;
  /** Pre-rendered safe HTML per translated language. */
  html: Partial<Record<CmsLang, string>>;
};

/** A published staff page, or null. */
export const getCmsPage = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => z.object({ slug: z.string().max(80) }).parse(d))
  .handler(async ({ data }): Promise<PublicCmsPage | null> => {
    const { data: row } = await publicDb().from("cms_pages").select("slug, hero_image, updated_at, content").eq("slug", data.slug).eq("published", true).maybeSingle();
    if (!row) return null;
    const content = row.content as unknown as CmsContent;
    const html: PublicCmsPage["html"] = {};
    for (const l of CMS_LANGS) if (hasLang(content, l)) html[l] = renderCmsMarkdown(content[l]!.body);
    return { slug: row.slug, heroImage: row.hero_image, updatedAt: row.updated_at, content, html };
  });

/** Published pages marked for the footer, with their titles in each language. */
export const listFooterPages = createServerFn({ method: "GET" }).handler(async () => {
  const { data } = await publicDb().from("cms_pages").select("slug, content").eq("published", true).eq("show_in_footer", true).order("sort_order").order("created_at");
  return (data ?? []).map((r) => {
    const c = r.content as unknown as CmsContent;
    const titles: Partial<Record<CmsLang, string>> = {};
    for (const l of CMS_LANGS) if (hasLang(c, l)) titles[l] = c[l]!.title;
    return { slug: r.slug, titles };
  });
});

/** Every published page address and date, for the sitemap. */
export async function listPublishedSlugs() {
  const { data } = await publicDb().from("cms_pages").select("slug, updated_at").eq("published", true);
  return data ?? [];
}

export const listCmsPagesAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertSales(context);
    const { data, error } = await context.supabase.from("cms_pages").select("id, slug, published, show_in_footer, sort_order, updated_at, content").order("sort_order").order("created_at");
    if (error) throw new Error("Lehtede laadimine ebaõnnestus");
    return (data ?? []).map((r) => {
      const c = r.content as unknown as CmsContent;
      return { id: r.id, slug: r.slug, published: r.published, showInFooter: r.show_in_footer, sortOrder: r.sort_order, updatedAt: r.updated_at, title: c.et?.title ?? r.slug, langs: CMS_LANGS.filter((l) => hasLang(c, l)) };
    });
  });

export const getCmsPageAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertSales(context);
    const { data: r } = await context.supabase.from("cms_pages").select("*").eq("id", data.id).maybeSingle();
    if (!r) return null;
    return { id: r.id, slug: r.slug, published: r.published, showInFooter: r.show_in_footer, sortOrder: r.sort_order, heroImage: r.hero_image, content: r.content as unknown as CmsContent, updatedAt: r.updated_at };
  });

/** Creates or updates a page. Returns errors as values so the editor keeps the staff member's text. */
export const saveCmsPage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => cmsSaveSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertSales(context);
    const row = {
      slug: data.slug, published: data.published, show_in_footer: data.showInFooter, sort_order: data.sortOrder,
      hero_image: data.heroImage, content: data.content as never, updated_at: new Date().toISOString(), updated_by: context.userId,
    };
    const res = data.id
      ? await context.supabase.from("cms_pages").update(row).eq("id", data.id).select("id").maybeSingle()
      : await context.supabase.from("cms_pages").insert({ ...row, created_by: context.userId }).select("id").maybeSingle();
    if (res.error) {
      if (res.error.code === "23505") return { ok: false as const, error: `Aadress /${data.slug} on juba teisel lehel kasutusel` };
      console.error("saveCmsPage", res.error);
      return { ok: false as const, error: "Salvestamine ebaõnnestus" };
    }
    if (!res.data) return { ok: false as const, error: "Lehte ei leitud" };
    return { ok: true as const, id: res.data.id };
  });

export const deleteCmsPage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertSales(context);
    const { error } = await context.supabase.from("cms_pages").delete().eq("id", data.id);
    if (error) throw new Error("Kustutamine ebaõnnestus");
    return { ok: true };
  });
