import { Marked, type Tokens } from "marked";
import { z } from "zod";

/** Staff-made pages (dashboard → Lehed). Shared by the editor, the server functions and the public page. */
export const CMS_LANGS = ["et", "en", "ru", "lv"] as const;
export type CmsLang = (typeof CMS_LANGS)[number];
export const CMS_LANG_LABEL: Record<CmsLang, string> = { et: "Eesti", en: "English", ru: "Русский", lv: "Latviešu" };

import { hasSectionContent, pageSectionsSchema, type PageRow } from "./page-builder";

export type CmsText = { title: string; lede: string; description: string; body: string; sections?: PageRow[] };
export type CmsContent = Partial<Record<CmsLang, CmsText>> & { et: CmsText };

/**
 * First path segments already used by the site (pages, files, old-site paths).
 * A staff page can never take one of these, so it cannot hide or replace an existing page.
 */
export const RESERVED_SLUGS = new Set([
  "admin", "andmed", "api", "artis", "auth", "brand", "brand-demo", "demofable", "demoanthropicskill", "documentation",
  "factory", "fable", "finnfoam", "kasulikku", "kert", "kkk", "kontakt", "lahendused", "privaatsuspoliitika", "sertifikaadid",
  "products", "resellers", "sales", "sellers", "sooja-maja-pakett", "tehas", "testhero", "tooted", "uudised",
  "uudised-kiirpost", "warmotech", "images", "assets", "media", "favicon", "robots", "sitemap", "sitemap-lehed",
  "llms", "stats", "est", "rus", "et", "en", "ru", "lv", "fi", "lk", "wp-content", "wp-admin", "feed",
]);

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugify(t: string) {
  return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
}

/** Returns an Estonian error message, or null when the address is free to use. */
export function slugProblem(slug: string): string | null {
  if (!slug) return "Aadress puudub";
  if (slug.length > 60) return "Aadress on liiga pikk (kuni 60 märki)";
  if (!SLUG_RE.test(slug)) return "Aadressis tohib olla ainult väiketähti a–z, numbreid ja sidekriipse";
  if (RESERVED_SLUGS.has(slug)) return `Aadress /${slug} on saidil juba kasutusel`;
  return null;
}

const text = z.object({
  title: z.string().trim().max(160),
  lede: z.string().trim().max(600),
  description: z.string().trim().max(300),
  body: z.string().max(4_000_000),
  sections: pageSectionsSchema.optional(),
});
export const cmsContentSchema = z.object({
  et: text
    .extend({ title: z.string().trim().min(2).max(160) })
    .refine((t) => t.body.trim().length > 0 || hasSectionContent(t.sections), {
      message: "Eestikeelne sisu või vähemalt üks rida on kohustuslik",
    }),
  en: text.optional(),
  ru: text.optional(),
  lv: text.optional(),
});
export const cmsSaveSchema = z.object({
  id: z.string().min(1).max(60).optional(),
  slug: z.string().refine((s) => slugProblem(s) === null, (s) => ({ message: slugProblem(s) ?? "" })),
  published: z.boolean(),
  showInFooter: z.boolean(),
  sortOrder: z.number().int().min(0).max(999),
  heroImage: z.string().max(1_400_000).regex(/^(data:image\/(jpeg|webp|png);base64,|https?:\/\/|\/)/).nullable(),
  content: cmsContentSchema,
});
export type CmsSave = z.infer<typeof cmsSaveSchema>;

/** A language counts as translated when it has a title and either Markdown body or row-layout sections. */
export function hasLang(c: CmsContent, l: CmsLang) {
  const t = c[l];
  return !!t && t.title.trim() !== "" && (t.body.trim() !== "" || hasSectionContent(t.sections));
}

/** Text for the visitor's language, falling back to English (for Latvian) and then Estonian. */
export function pickCms(c: CmsContent, lang: string): { text: CmsText; lang: CmsLang } {
  const order: CmsLang[] = lang === "lv" ? ["lv", "en", "et"] : lang === "en" ? ["en", "et"] : lang === "ru" ? ["ru", "et"] : ["et"];
  for (const l of order) if (hasLang(c, l)) return { text: c[l]!, lang: l };
  return { text: c.et, lang: "et" };
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const safeHref = (h: string) => /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(h.trim());
const safeSrc = (h: string) => /^(https:\/\/|\/(?!\/)|data:image\/(jpeg|png|webp);base64,)/i.test(h.trim());

const md = new Marked({ gfm: true, breaks: false });
md.use({
  renderer: {
    // Raw HTML typed into the editor is shown as text, never run.
    html: ({ text }: Tokens.HTML | Tokens.Tag) => esc(text),
    link({ href, title, tokens }: Tokens.Link) {
      const inner = this.parser.parseInline(tokens);
      if (!safeHref(href)) return inner;
      const ext = /^https?:\/\//i.test(href);
      return `<a href="${esc(href)}"${title ? ` title="${esc(title)}"` : ""}${ext ? ' target="_blank" rel="noopener noreferrer"' : ""}>${inner}</a>`;
    },
    image({ href, title, text }: Tokens.Image) {
      if (!safeSrc(href)) return esc(text);
      const img = `<img src="${esc(href)}" alt="${esc(text)}" loading="lazy" />`;
      return title ? `<figure>${img}<figcaption>${esc(title)}</figcaption></figure>` : img;
    },
    table(token: Tokens.Table) {
      const head = token.header.map((c) => `<th>${this.parser.parseInline(c.tokens)}</th>`).join("");
      const rows = token.rows.map((r) => `<tr>${r.map((c) => `<td>${this.parser.parseInline(c.tokens)}</td>`).join("")}</tr>`).join("");
      return `<div class="guide-table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
    },
  },
});

/** Markdown → safe HTML for staff pages. */
export function renderCmsMarkdown(src: string): string {
  return md.parse(src, { async: false }) as string;
}
