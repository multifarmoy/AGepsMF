import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

export const priceInput = z.object({
  id: z.string().uuid().optional(),
  brand: z.enum(["Estplast", "Finnfoam", "Warmotech"]),
  product: z.string().trim().min(1).max(200),
  thickness_mm: z.number().int().min(1).max(1000).nullable(),
  unit: z.enum(["m2", "m3", "tk", "pakk", "jm"]),
  price_eur: z.number().min(0).max(1_000_000),
  note: z.string().max(500).nullable(),
});

async function assertSales(context: { supabase: any; userId: string }) {
  const { data, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "sales" });
  return !error && !!data;
}

export const listPrices = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  if (!(await assertSales(context))) return { allowed: false, prices: [] };
  const { data, error } = await context.supabase.from("price_list").select("*").order("brand").order("product").order("thickness_mm");
  if (error) throw new Error("Unable to load prices");
  return { allowed: true, prices: data };
});

export const savePrice = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => priceInput.parse(i))
  .handler(async ({ context, data }) => {
    if (!(await assertSales(context))) throw new Error("Forbidden");
    const { id, ...row } = data;
    const q = id
      ? context.supabase.from("price_list").update({ ...row, updated_at: new Date().toISOString() }).eq("id", id)
      : context.supabase.from("price_list").insert(row);
    const { error } = await q;
    if (error) throw new Error("Unable to save price");
    return { ok: true };
  });

export const deletePrice = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => z.object({ id: z.string().uuid() }).parse(i))
  .handler(async ({ context, data }) => {
    if (!(await assertSales(context))) throw new Error("Forbidden");
    const { error } = await context.supabase.from("price_list").delete().eq("id", data.id);
    if (error) throw new Error("Unable to delete price");
    return { ok: true };
  });
