import { describe, expect, it } from "vitest";
import { applyAssistantDraft, assistantInputSchema } from "./cms-assistant";
import { assistantEndpoint } from "./cms-assistant.server";
import type { CmsContent, CmsText } from "./cms";

const text = (title: string): CmsText => ({ title, lede: "", description: "", body: `${title} body` });

describe("CMS AI assistant", () => {
  it("applies a reviewed draft to exactly one language", () => {
    const before: CmsContent = { et: text("Eesti"), en: text("English") };
    const after = applyAssistantDraft(before, "ru", text("Русский"));
    expect(after.et).toBe(before.et);
    expect(after.en).toBe(before.en);
    expect(after.ru).toEqual(text("Русский"));
    expect(before.ru).toBeUndefined();
  });

  it("requires a brief for a new draft and source text for translations", () => {
    const base = { lang: "ru", prompt: "", source: text("Eesti") };
    expect(assistantInputSchema.safeParse({ ...base, action: "draft" }).success).toBe(false);
    expect(assistantInputSchema.safeParse({ ...base, action: "translate", source: { ...text(""), body: "" } }).success).toBe(false);
    expect(assistantInputSchema.safeParse({ ...base, action: "translate" }).success).toBe(true);
  });

  it("allows only deployment-owned HTTPS OpenAI-compatible endpoints", () => {
    expect(assistantEndpoint("https://llm.example.com/v1")).toBe("https://llm.example.com/v1/chat/completions");
    expect(() => assistantEndpoint("http://localhost:4000/v1")).toThrow();
    expect(() => assistantEndpoint("https://user:secret@llm.example.com/v1")).toThrow();
  });
});
