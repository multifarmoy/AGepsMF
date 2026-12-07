import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Whether the signed-in account may use the staff dashboard (sales role). */
export const getAdminAccess = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "sales" });
    const email = (context.claims as { email?: string }).email ?? null;
    return { allowed: !!data, email };
  });

/** Numbers for the dashboard home tiles. */
export const getAdminOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = context.supabase;
    const { data: ok } = await db.rpc("has_role", { _user_id: context.userId, _role: "sales" });
    if (!ok) throw new Error("Forbidden");
    const week = new Date(Date.now() - 7 * 86400000).toISOString();
    const count = async (q: PromiseLike<{ count: number | null }>) => (await q).count ?? 0;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [newLeads, leadsWeek, posts, viewsWeek, downloadsWeek, contactWeek, contactAll, hero] = await Promise.all([
      count(db.from("calculator_quote_requests").select("id", { count: "exact", head: true }).eq("status", "new")),
      count(db.from("calculator_quote_requests").select("id", { count: "exact", head: true }).gte("created_at", week)),
      count(db.from("quick_posts").select("id", { count: "exact", head: true }).eq("published", true)),
      count(db.from("page_events").select("id", { count: "exact", head: true }).eq("kind", "view").gte("created_at", week)),
      count(db.from("page_events").select("id", { count: "exact", head: true }).eq("kind", "download").gte("created_at", week)),
      count(supabaseAdmin.from("contact_submissions").select("id", { count: "exact", head: true }).gte("created_at", week)),
      count(supabaseAdmin.from("contact_submissions").select("id", { count: "exact", head: true })),
      db.from("site_settings").select("value, updated_at").eq("key", "hero").maybeSingle(),
    ]);
    const slides = (hero.data?.value as { slides?: unknown[] } | null)?.slides?.length ?? null;
    return { newLeads, leadsWeek, posts, viewsWeek, downloadsWeek, contactWeek, contactAll, heroSlides: slides, heroUpdated: hero.data?.updated_at ?? null, linkedin: !!(process.env["LOVABLE_API_KEY"] && process.env["LINKEDIN_API_KEY"]) };
  });

/** Latest contact-form messages (stored server-only; read with the service role after the sales check). */
export const listContactMessages = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: ok } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "sales" });
    if (!ok) throw new Error("Forbidden");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.from("contact_submissions").select("id, name, email, phone, message, created_at").order("created_at", { ascending: false }).limit(200);
    if (error) throw new Error("Unable to load messages");
    return data;
  });
