import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import type { HeroConfig } from "./hero";

const slide = z.object({
  type: z.enum(["image", "video"]),
  url: z.string().max(1_400_000).regex(/^(data:image\/(jpeg|webp|png);base64,|https:\/\/|\/)/),
  eyebrow: z.string().max(80).optional(),
  headline: z.string().max(160).optional(),
  title: z.string().max(160).optional(),
  hidden: z.boolean().optional(),
});
const schema = z.object({
  mode: z.enum(["slideshow", "shuffle", "single"]),
  seconds: z.number().min(1).max(60),
  singleIndex: z.number().int().min(0),
  slides: z.array(slide).max(30),
});

/** Returns the saved hero setup, or null when staff have not saved one (site uses built-in slides). */
export const getHeroConfig = createServerFn({ method: "GET" }).handler(async (): Promise<HeroConfig | null> => {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  const db = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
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
  const { data } = await db.from("site_settings").select("value").eq("key", "hero").maybeSingle();
  const parsed = schema.safeParse(data?.value);
  return parsed.success && parsed.data.slides.some((s) => !s.hidden) ? parsed.data : null;
});

export const canEditHero = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "sales" });
    return { allowed: !!data };
  });

export const saveHeroConfig = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => schema.parse(d))
  .handler(async ({ data, context }) => {
    const { data: ok } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "sales" });
    if (!ok) throw new Error("Forbidden");
    if (!data.slides.some((s) => !s.hidden)) throw new Error("At least one slide must be visible");
    const { error } = await context.supabase.from("site_settings").upsert({ key: "hero", value: data as never, updated_at: new Date().toISOString(), updated_by: context.userId });
    if (error) throw new Error("Save failed");
    return { ok: true };
  });
