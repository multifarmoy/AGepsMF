import { z } from "zod";
import { CMS_LANGS, type CmsContent, type CmsLang, type CmsText } from "./cms";

export const assistantTextSchema = z.object({
  title: z.string().min(1).max(200),
  lede: z.string().max(1000),
  description: z.string().max(320),
  body: z.string().min(1).max(80000),
}).strict();
export const assistantInputSchema = z.object({
  lang: z.enum(CMS_LANGS),
  action: z.enum(["draft", "edit", "translate", "seo", "format"]),
  prompt: z.string().max(6000),
  source: z.object({ title: z.string().max(200), lede: z.string().max(1000), description: z.string().max(320), body: z.string().max(80000) }).strict(),
}).strict().superRefine((v, ctx) => {
  if (v.action === "draft" && !v.prompt.trim()) ctx.addIssue({ code: "custom", message: "A brief is required", path: ["prompt"] });
  if (v.action !== "draft" && !v.source.body.trim()) ctx.addIssue({ code: "custom", message: "Source content is required", path: ["source", "body"] });
});
export type AssistantInput = z.infer<typeof assistantInputSchema>;
export type AssistantResult = { ok: true; draft: CmsText; model: string } | { ok: false; error: "unavailable" | "credits" | "denied" | "invalid" };

/** Applying a suggestion changes exactly one language; persistence remains an explicit editor action. */
export function applyAssistantDraft(content: CmsContent, lang: CmsLang, draft: CmsText): CmsContent {
  return { ...content, [lang]: assistantTextSchema.parse(draft) };
}