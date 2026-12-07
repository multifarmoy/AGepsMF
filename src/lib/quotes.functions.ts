import { createServerFn } from "@tanstack/react-start";
import { quoteSchema } from "./quote-schema";

export const saveQuoteRequest = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => quoteSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: existing, error: lookupError } = await supabaseAdmin.from("calculator_quote_requests").select("id").eq("id", data.id).maybeSingle();
    if (lookupError) throw new Error("Unable to save enquiry");
    if (existing) return { id: data.id };
    const { count, error: rateError } = await supabaseAdmin.from("calculator_quote_requests").select("id", { count: "exact", head: true }).eq("email", data.email.toLowerCase()).gte("created_at", new Date(Date.now() - 3600000).toISOString());
    if (rateError || (count ?? 0) >= 5) throw new Error("Please try again later");
    const { error } = await supabaseAdmin.from("calculator_quote_requests").upsert({
      id: data.id, name: data.name, email: data.email.toLowerCase(), phone: data.phone,
      delivery_location: data.town, note: data.note, source: data.source,
      product_slug: data.productSlug ?? null,
      calculation: JSON.parse(JSON.stringify(data.calculation)),
      calculation_summary: data.summary,
    }, { onConflict: "id", ignoreDuplicates: true });
    if (error) { console.error("Quote storage failed", error.code); throw new Error("Unable to save enquiry"); }
    return { id: data.id };
  });