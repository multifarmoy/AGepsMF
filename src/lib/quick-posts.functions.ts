import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import type { NewsArticle, NewsTag } from "@/content/news";

type Row = Database["public"]["Tables"]["quick_posts"]["Row"];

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

/** Quick posts are Estonian-only; the same text is shown in every language. */
export function toArticle(r: Row): NewsArticle {
  const paras = r.body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const excerpt = (paras[0] ?? "").slice(0, 200);
  const same = <T,>(v: T) => ({ et: v, en: v, ru: v });
  return {
    slug: r.slug,
    date: r.created_at.slice(0, 10),
    tag: r.tag as NewsTag,
    image: r.image_url ?? undefined,
    title: same(r.title),
    excerpt: same(excerpt),
    body: same(r.link ? [...paras, r.link] : paras),
  };
}

export const listQuickPosts = createServerFn({ method: "GET" }).handler(async () => {
  const { data } = await publicDb().from("quick_posts").select("*").eq("published", true).order("created_at", { ascending: false }).limit(50);
  return (data ?? []).map(toArticle);
});

export const getQuickPost = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => z.object({ slug: z.string().max(120) }).parse(d))
  .handler(async ({ data }) => {
    const { data: row } = await publicDb().from("quick_posts").select("*").eq("slug", data.slug).eq("published", true).maybeSingle();
    return row ? toArticle(row) : null;
  });

const postSchema = z.object({
  title: z.string().trim().min(3).max(160),
  tag: z.enum(["uudis", "artikkel", "juhend"]),
  body: z.string().trim().min(1).max(8000),
  link: z.string().trim().url().max(500).optional().or(z.literal("")),
  image: z.string().max(1_400_000).regex(/^(data:image\/(jpeg|webp|png);base64,|https:\/\/)/).optional().or(z.literal("")),
});

export function slugify(t: string) {
  return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) || "postitus";
}

async function assertSales(ctx: { supabase: any; userId: string }) {
  const { data } = await ctx.supabase.rpc("has_role", { _user_id: ctx.userId, _role: "sales" });
  if (!data) throw new Error("Forbidden");
}

export const listMyQuickPosts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: ok } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "sales" });
    if (!ok) return { allowed: false, posts: [] as Pick<Row, "id" | "slug" | "title" | "created_at" | "published">[] };
    const { data } = await context.supabase.from("quick_posts").select("id, slug, title, created_at, published").order("created_at", { ascending: false });
    return { allowed: true, posts: data ?? [] };
  });

export const createQuickPost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => postSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertSales(context);
    const slug = `${slugify(data.title)}-${Date.now().toString(36).slice(-4)}`;
    const { error } = await context.supabase.from("quick_posts").insert({
      slug, title: data.title, tag: data.tag, body: data.body,
      link: data.link || null, image_url: data.image || null, created_by: context.userId,
    });
    if (error) throw new Error("Save failed");
    return { slug };
  });

export const setQuickPostPublished = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string; published: boolean }) => z.object({ id: z.string().uuid(), published: z.boolean() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertSales(context);
    const { error } = await context.supabase.from("quick_posts").update({ published: data.published }).eq("id", data.id);
    if (error) throw new Error("Update failed");
    return { ok: true };
  });

const LI_GATEWAY = "https://connector-gateway.lovable.dev/linkedin";

/**
 * Shares a published quick post on LinkedIn as an article link (LinkedIn builds the preview card).
 * Returns a plain error message instead of throwing so the saved post is never lost.
 */
export const shareQuickPostToLinkedIn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { slug: string }) => z.object({ slug: z.string().max(120) }).parse(d))
  .handler(async ({ data, context }) => {
    await assertSales(context);
    const lovableKey = process.env["LOVABLE_API_KEY"];
    const liKey = process.env["LINKEDIN_API_KEY"];
    if (!lovableKey || !liKey) return { ok: false as const, error: "LinkedIn pole veel ühendatud" };
    const { data: row } = await context.supabase.from("quick_posts").select("*").eq("slug", data.slug).maybeSingle();
    if (!row) return { ok: false as const, error: "Postitust ei leitud" };
    const { getRequest } = await import("@tanstack/react-start/server");
    const origin = new URL(getRequest().url).origin;
    const headers = { Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": liKey, "Content-Type": "application/json" };
    const me = await fetch(`${LI_GATEWAY}/v2/userinfo`, { headers });
    if (!me.ok) { const t = await me.text(); console.error(`LinkedIn userinfo [${me.status}]: ${t}`); return { ok: false as const, error: `ühendus ebaõnnestus (${me.status})` }; }
    const { sub } = (await me.json()) as { sub: string };
    const url = `${origin}/uudised/${row.slug}`;
    const excerpt = row.body.split(/\n\s*\n/)[0]?.trim() ?? "";
    const res = await fetch(`${LI_GATEWAY}/v2/ugcPosts`, {
      method: "POST",
      headers: { ...headers, "X-Restli-Protocol-Version": "2.0.0" },
      body: JSON.stringify({
        author: `urn:li:person:${sub}`,
        lifecycleState: "PUBLISHED",
        specificContent: { "com.linkedin.ugc.ShareContent": {
          shareCommentary: { text: `${row.title}\n\n${excerpt}`.slice(0, 2900) },
          shareMediaCategory: "ARTICLE",
          media: [{ status: "READY", originalUrl: url, title: { text: row.title } }],
        } },
        visibility: { "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC" },
      }),
    });
    if (!res.ok) { const t = await res.text(); console.error(`LinkedIn post [${res.status}]: ${t}`); return { ok: false as const, error: `jagamine ebaõnnestus (${res.status})` }; }
    return { ok: true as const };
  });
