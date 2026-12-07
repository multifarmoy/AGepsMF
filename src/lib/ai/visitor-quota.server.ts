// Visitor limits for billable AI features: hashed IP counters in ai_scan_events; sales role unlimited.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type QuotaLimits = { perHour: number; perDay: number; siteDay: number };
export type QuotaBlock = "limit_hour" | "limit_day" | "limit_site" | null;

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function isSalesCaller(request: Request): Promise<boolean> {
  const token = /^Bearer\s+(.+)$/i.exec(request.headers.get("authorization") ?? "")?.[1];
  const url = process.env["SUPABASE_URL"], key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!token || !url || !key) return false;
  const sb = createClient(url, key, { auth: { persistSession: false }, global: { headers: { Authorization: `Bearer ${token}` } } });
  const { data } = await sb.auth.getUser(token);
  if (!data.user) return false;
  const { data: ok } = await sb.rpc("has_role", { _user_id: data.user.id, _role: "sales" });
  return ok === true;
}

/** Counts one use unless the caller is blocked; returns the block reason or null. */
export async function takeVisitorQuota(request: Request, feature: string, limits: QuotaLimits): Promise<QuotaBlock> {
  if (await isSalesCaller(request).catch(() => false)) return null;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const counters = () => (supabaseAdmin as unknown as SupabaseClient).from("ai_scan_events");
  const ip = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const bucket = await sha256(`${ip}|${feature}|estplast`);
  const since = (ms: number) => new Date(Date.now() - ms).toISOString();
  const count = async (ms: number, own: boolean) => {
    let q = counters().select("id", { count: "exact", head: true }).eq("feature", feature).gte("created_at", since(ms));
    if (own) q = q.eq("bucket", bucket);
    return (await q).count ?? 0;
  };
  const [hour, day, site] = await Promise.all([count(3600e3, true), count(86400e3, true), count(86400e3, false)]);
  if (site >= limits.siteDay) return "limit_site";
  if (day >= limits.perDay) return "limit_day";
  if (hour >= limits.perHour) return "limit_hour";
  await counters().insert({ feature, bucket });
  await counters().delete().lt("created_at", since(3 * 86400e3));
  return null;
}
