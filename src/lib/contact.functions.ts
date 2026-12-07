import { createServerFn } from "@tanstack/react-start";
import { contactSchema } from "./contact-schema";

export const submitContactEnquiry = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => contactSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: existing, error: lookupError } = await supabaseAdmin.from("contact_submissions").select("id").eq("id", data.id).maybeSingle();
    if (lookupError) throw new Error("Unable to save enquiry");
    if (existing) return { id: data.id };
    const { count, error: rateError } = await supabaseAdmin.from("contact_submissions").select("id", { count: "exact", head: true }).eq("email", data.email.toLowerCase()).gte("created_at", new Date(Date.now() - 3600000).toISOString());
    if (rateError || (count ?? 0) >= 5) throw new Error("Please try again later");
    const { error } = await supabaseAdmin.from("contact_submissions").insert({
      id: data.id,
      name: data.name,
      email: data.email.toLowerCase(),
      phone: data.phone,
      message: data.message,
    });
    if (error) { console.error("Contact storage failed", error.code); throw new Error("Unable to save enquiry"); }
    return { id: data.id };
  });
