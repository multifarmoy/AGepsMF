import { z } from "zod";

/**
 * Constrained Row-Layout Builder schema for Estplast CMS pages (Töölaud → Lehed).
 * Enforces the 5 brand-approved column presets, 5 block types, 3 surface styles,
 * and smart links across all 4 languages (ET / EN / RU / LV).
 */

export const ROW_PRESETS = ["1", "1-1", "2-1", "1-2", "1-1-1"] as const;
export type RowPreset = (typeof ROW_PRESETS)[number];

export const ROW_PRESET_META: Record<
  RowPreset,
  { label: string; cols: number; gridClass: string; slotClasses: string[]; ratios: string }
> = {
  "1": {
    label: "1/1",
    cols: 1,
    gridClass: "grid-cols-1",
    slotClasses: ["col-span-1"],
    ratios: "100%",
  },
  "1-1": {
    label: "1/2 + 1/2",
    cols: 2,
    gridClass: "grid-cols-1 md:grid-cols-2",
    slotClasses: ["col-span-1", "col-span-1"],
    ratios: "50% / 50%",
  },
  "2-1": {
    label: "2/3 + 1/3",
    cols: 2,
    gridClass: "grid-cols-1 md:grid-cols-3",
    slotClasses: ["md:col-span-2", "md:col-span-1"],
    ratios: "66% / 33%",
  },
  "1-2": {
    label: "1/3 + 2/3",
    cols: 2,
    gridClass: "grid-cols-1 md:grid-cols-3",
    slotClasses: ["md:col-span-1", "md:col-span-2"],
    ratios: "33% / 66%",
  },
  "1-1-1": {
    label: "1/3 + 1/3 + 1/3",
    cols: 3,
    gridClass: "grid-cols-1 md:grid-cols-3",
    slotClasses: ["col-span-1", "col-span-1", "col-span-1"],
    ratios: "33% / 33% / 33%",
  },
};

export const BLOCK_TYPES = ["markdown", "image", "drawing", "product", "cta"] as const;
export type BlockType = (typeof BLOCK_TYPES)[number];

export const BLOCK_TYPE_LABEL: Record<BlockType, string> = {
  markdown: "Tekst / Markdown",
  image: "Pilt",
  drawing: "Sõlmjoonis (Inventuur)",
  product: "Tootekaart (Tooted)",
  cta: "CTA / Kontaktkaart",
};

export const SURFACE_STYLES = ["default", "white", "dark-green"] as const;
export type SurfaceStyle = (typeof SURFACE_STYLES)[number];

export const SURFACE_STYLE_LABEL: Record<SurfaceStyle, string> = {
  default: "Vaikimisi",
  white: "Valge kaart",
  "dark-green": "Tumeroheline",
};

export const SURFACE_CLASSES: Record<SurfaceStyle, string> = {
  default: "bg-transparent text-foreground",
  white: "rounded-sm border-2 border-border bg-card p-5 text-card-foreground",
  "dark-green": "rounded-sm border-2 border-band bg-band p-5 text-band-foreground",
};

export const LINK_KINDS = ["none", "page", "product", "inventory", "custom"] as const;
export type LinkKind = (typeof LINK_KINDS)[number];

export const slotLinkSchema = z.object({
  kind: z.enum(LINK_KINDS).default("none"),
  href: z.string().max(1000).default(""),
  label: z.string().max(160).default(""),
  newTab: z.boolean().default(false),
});
export type SlotLink = z.infer<typeof slotLinkSchema>;

export const pageSlotSchema = z.object({
  id: z.string().min(1).max(60),
  type: z.enum(BLOCK_TYPES).default("markdown"),
  surface: z.enum(SURFACE_STYLES).default("default"),
  // Markdown block
  markdown: z.string().max(200_000).optional(),
  // Image block
  imageUrl: z.string().max(1_500_000).optional(),
  imageAlt: z.string().max(300).optional(),
  imageCaption: z.string().max(300).optional(),
  // Drawing block (from Inventuur)
  inventoryId: z.string().max(120).optional(),
  drawingTitle: z.string().max(300).optional(),
  drawingCode: z.string().max(120).optional(),
  drawingPreviewUrl: z.string().max(1000).optional(),
  drawingLinks: z.array(z.object({ label: z.string().max(60), url: z.string().max(1000) })).optional(),
  // Product block (from Tooted)
  productSlug: z.string().max(120).optional(),
  productBrand: z.enum(["eps", "finnfoam_xps"]).optional(),
  // CTA / Contact card block
  ctaEyebrow: z.string().max(120).optional(),
  ctaTitle: z.string().max(200).optional(),
  ctaBody: z.string().max(1500).optional(),
  ctaButtonText: z.string().max(120).optional(),
  ctaPhone: z.string().max(80).optional(),
  ctaEmail: z.string().max(160).optional(),
  // Clickable smart link on image, card, or CTA button
  link: slotLinkSchema.optional(),
});
export type PageSlot = z.infer<typeof pageSlotSchema>;

export const pageRowSchema = z.object({
  id: z.string().min(1).max(60),
  preset: z.enum(ROW_PRESETS),
  slots: z.array(pageSlotSchema).min(1).max(3),
  rowLink: slotLinkSchema.optional(),
});
export type PageRow = z.infer<typeof pageRowSchema>;

export const pageSectionsSchema = z.array(pageRowSchema).max(60);

export function uid(prefix = "id"): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createEmptySlot(type: BlockType = "markdown"): PageSlot {
  return {
    id: uid("slot"),
    type,
    surface: type === "cta" || type === "product" ? "white" : "default",
    markdown: "",
    link: { kind: "none", href: "", label: "", newTab: false },
  };
}

export function createRow(preset: RowPreset): PageRow {
  const count = ROW_PRESET_META[preset].cols;
  return {
    id: uid("row"),
    preset,
    slots: Array.from({ length: count }, () => createEmptySlot("markdown")),
    rowLink: { kind: "none", href: "", label: "", newTab: false },
  };
}

/** Resize a row's slot array when changing its column preset while preserving existing content. */
export function resizeRowPreset(row: PageRow, nextPreset: RowPreset): PageRow {
  const count = ROW_PRESET_META[nextPreset].cols;
  const slots = row.slots.slice(0, count);
  while (slots.length < count) slots.push(createEmptySlot("markdown"));
  return { ...row, preset: nextPreset, slots };
}

export function isSafeLinkHref(href?: string): boolean {
  if (!href) return false;
  const trimmed = href.trim();
  return /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(trimmed);
}

/** Returns true if any slot in the section list contains visible content. */
export function hasSectionContent(rows?: PageRow[]): boolean {
  if (!rows || rows.length === 0) return false;
  return rows.some((r) =>
    r.slots.some(
      (s) =>
        (s.type === "markdown" && !!s.markdown?.trim()) ||
        (s.type === "image" && !!s.imageUrl?.trim()) ||
        (s.type === "drawing" && !!(s.drawingPreviewUrl || s.drawingLinks?.length || s.inventoryId)) ||
        (s.type === "product" && !!s.productSlug) ||
        (s.type === "cta" && !!(s.ctaTitle?.trim() || s.ctaBody?.trim())),
    ),
  );
}
