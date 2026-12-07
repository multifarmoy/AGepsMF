import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assistantInputSchema } from "./cms-assistant";

export const draftCmsContent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(assistantInputSchema)
  .handler(async ({ data, context }) => {
    const { data: allowed, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "sales" });
    if (error || allowed !== true) throw new Error("Forbidden");
    const { createAssistantDraft } = await import("./cms-assistant.server");
    return createAssistantDraft(data, getRequest().signal);
  });