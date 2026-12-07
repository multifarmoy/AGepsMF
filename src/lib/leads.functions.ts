import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { LEAD_STATUSES } from "./leads";

export const listSalesLeads = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: allowed, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "sales" });
    if (roleError || !allowed) return { allowed: false, leads: [] };
    const leads = [];
    for (let offset = 0; ; offset += 500) {
      const { data, error } = await context.supabase.from("calculator_quote_requests").select("*").order("created_at", { ascending: false }).order("id").range(offset, offset + 499);
      if (error) throw new Error("Unable to load enquiries");
      leads.push(...data);
      if (data.length < 500) break;
    }
    return { allowed: true, leads };
  });

export const updateLeadStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid(), status: z.enum(LEAD_STATUSES) }).parse(input))
  .handler(async ({ context, data }) => {
    const { data: allowed, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "sales" });
    if (roleError || !allowed) throw new Error("Forbidden");
    const { data: lead, error } = await context.supabase.from("calculator_quote_requests").update({ status: data.status }).eq("id", data.id).select("id,status,status_updated_at").single();
    if (error) throw new Error("Unable to update enquiry");
    return lead;
  });