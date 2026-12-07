import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const GRAPH = "https://graph.facebook.com/v21.0";
type FbSettings = { page_id: string; token: string };

async function assertSales(ctx: { supabase: any; userId: string }) {
  const { data } = await ctx.supabase.rpc("has_role", { _user_id: ctx.userId, _role: "sales" });
  if (!data) throw new Error("Forbidden");
}

/** Reads the page settings with the service role (the table has no client access). Env vars win when set. */
async function loadSettings(): Promise<(FbSettings & { updated_at: string | null; source: "env" | "admin" }) | null> {
  const envId = process.env["FACEBOOK_PAGE_ID"], envToken = process.env["FACEBOOK_PAGE_ACCESS_TOKEN"];
  if (envId && envToken) return { page_id: envId, token: envToken, updated_at: null, source: "env" };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin.from("integration_secrets").select("value, updated_at").eq("key", "facebook").maybeSingle();
  const v = data?.value as Partial<FbSettings> | undefined;
  return v?.page_id && v.token ? { page_id: v.page_id, token: v.token, updated_at: data!.updated_at, source: "admin" } : null;
}

/** Status for staff screens. The token itself is never sent back to the browser. */
export const getFacebookStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertSales(context);
    const s = await loadSettings();
    return s ? { configured: true as const, pageId: s.page_id, tokenHint: `…${s.token.slice(-4)}`, updatedAt: s.updated_at, source: s.source } : { configured: false as const };
  });

export const saveFacebookSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ pageId: z.string().trim().regex(/^\d{5,25}$/, "Page ID is digits only"), token: z.string().trim().min(20).max(1000) }).parse(d))
  .handler(async ({ data, context }) => {
    await assertSales(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("integration_secrets").upsert({ key: "facebook", value: { page_id: data.pageId, token: data.token }, updated_at: new Date().toISOString(), updated_by: context.userId });
    if (error) throw new Error("Save failed");
    return { ok: true };
  });

export const clearFacebookSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertSales(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("integration_secrets").delete().eq("key", "facebook");
    return { ok: true };
  });

/**
 * Shares a published quick post to the Facebook page as a link post (Facebook builds the preview card).
 * Returns a plain error message instead of throwing so the saved post is never lost.
 */
export const shareQuickPostToFacebook = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { slug: string }) => z.object({ slug: z.string().max(120) }).parse(d))
  .handler(async ({ data, context }) => {
    await assertSales(context);
    const s = await loadSettings();
    if (!s) return { ok: false as const, error: "Facebooki võti on lisamata (Admin → Seaded)" };
    const { data: row } = await context.supabase.from("quick_posts").select("slug, title, body").eq("slug", data.slug).maybeSingle();
    if (!row) return { ok: false as const, error: "Postitust ei leitud" };
    const { getRequest } = await import("@tanstack/react-start/server");
    const origin = new URL(getRequest().url).origin;
    const excerpt = row.body.split(/\n\s*\n/)[0]?.trim() ?? "";
    const body = new URLSearchParams({ message: `${row.title}\n\n${excerpt}`.slice(0, 5000), link: `${origin}/uudised/${row.slug}`, access_token: s.token });
    try {
      const res = await fetch(`${GRAPH}/${encodeURIComponent(s.page_id)}/feed`, { method: "POST", body });
      if (!res.ok) { const t = await res.text(); console.error(`Facebook post [${res.status}]: ${t}`); return { ok: false as const, error: `jagamine ebaõnnestus (${res.status})` }; }
      return { ok: true as const };
    } catch (e) {
      console.error("Facebook post failed", e);
      return { ok: false as const, error: "ühendus ebaõnnestus" };
    }
  });
