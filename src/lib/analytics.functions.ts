import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { isBot, isTrackedPath, summarize, type EventRow } from "./analytics";

function publicDb() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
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

const eventSchema = z.object({
  kind: z.enum(["view", "download", "outbound"]),
  path: z.string().trim().min(1).max(300).regex(/^\//),
  target: z.string().trim().max(500).optional(),
  referrer: z.string().trim().max(500).optional(),
  lang: z.enum(["et", "en", "ru", "fi", "lv"]).optional(),
});

/** Records one anonymous page event. Never throws to the visitor; bots and staff pages are skipped. */
export const trackEvent = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => eventSchema.parse(d))
  .handler(async ({ data }) => {
    try {
      const { getRequest } = await import("@tanstack/react-start/server");
      const req = getRequest();
      if (isBot(req.headers.get("user-agent"))) return { ok: false };
      const path = data.path.split(/[?#]/)[0]!.replace(/(.)\/$/, "$1");
      if (!isTrackedPath(path)) return { ok: false };
      let referrer_host: string | null = null;
      if (data.referrer) {
        try { const h = new URL(data.referrer).host; if (h && h !== new URL(req.url).host && !/(^|\.)lovableproject\.com$|^id-preview--/.test(h)) referrer_host = h.slice(0, 200); } catch { /* ignore */ }
      }
      const { error } = await publicDb().from("page_events").insert({ kind: data.kind, path, target: data.target || null, referrer_host, lang: data.lang ?? null });
      return { ok: !error };
    } catch {
      return { ok: false };
    }
  });

export const getAnalytics = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { days: number }) => z.object({ days: z.number().int().min(1).max(180) }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: ok } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "sales" });
    if (!ok) throw new Error("Forbidden");
    const now = new Date();
    const since = new Date(now.getTime() - data.days * 86400000).toISOString();
    const rows: EventRow[] = [];
    for (let offset = 0; offset < 50000; offset += 1000) {
      const { data: page, error } = await context.supabase.from("page_events").select("created_at, kind, path, target, referrer_host").gte("created_at", since).order("created_at").range(offset, offset + 999);
      if (error) throw new Error("Unable to load statistics");
      rows.push(...page);
      if (page.length < 1000) break;
    }
    const quoteSince = new Date(Math.min(new Date(since).getTime(), now.getTime() - 12 * 7 * 86400000)).toISOString();
    const { data: quotes } = await context.supabase.from("calculator_quote_requests").select("created_at").gte("created_at", quoteSince).limit(5000);
    return summarize(rows, (quotes ?? []).map((q) => q.created_at), now, data.days);
  });
