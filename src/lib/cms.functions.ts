import { z } from "zod";
import { pb, assertSales, dataUrlToFile, pbEscape, pbFileUrl } from "./pb";
import {
  CMS_LANGS,
  cmsSaveSchema,
  hasLang,
  renderCmsMarkdown,
  slugProblem,
  type CmsContent,
  type CmsLang,
  type CmsSave,
} from "./cms";
import type { PageRow } from "./page-builder";

export type PublicCmsPage = {
  id: string;
  slug: string;
  heroImage: string | null;
  content: CmsContent;
  html: Partial<Record<CmsLang, string>>;
  sections: Partial<Record<CmsLang, PageRow[]>>;
  updatedAt: string;
};

export type AdminCmsSummary = {
  id: string;
  slug: string;
  title: string;
  published: boolean;
  showInFooter: boolean;
  sortOrder: number;
  langs: CmsLang[];
  updatedAt: string;
};

export type AdminCmsPage = {
  id: string;
  slug: string;
  published: boolean;
  showInFooter: boolean;
  sortOrder: number;
  heroImage: string | null;
  content: CmsContent;
  updatedAt: string;
};

type RawPageRecord = {
  id: string;
  collectionId: string;
  collectionName: string;
  slug: string;
  published?: boolean;
  show_in_footer?: boolean;
  sort_order?: number;
  hero_image_file?: string;
  hero_image_url?: string;
  content?: CmsContent;
  sections?: Partial<Record<CmsLang, PageRow[]>>;
  updated?: string;
};

function mergeContent(rec: RawPageRecord): CmsContent {
  const base: CmsContent = rec.content?.et
    ? { ...rec.content }
    : { et: { title: rec.slug, lede: "", description: "", body: "" } };
  // Also hydrate `sections` stored in top-level JSON column into each language's CmsText
  if (rec.sections && typeof rec.sections === "object") {
    for (const l of CMS_LANGS) {
      const langSections = rec.sections[l];
      if (Array.isArray(langSections) && langSections.length > 0) {
        base[l] = {
          title: base[l]?.title ?? (l === "et" ? rec.slug : ""),
          lede: base[l]?.lede ?? "",
          description: base[l]?.description ?? "",
          body: base[l]?.body ?? "",
          sections: langSections,
        };
      }
    }
  }
  return base;
}

function resolveHero(rec: RawPageRecord): string | null {
  if (rec.hero_image_file) return pbFileUrl(rec, rec.hero_image_file);
  return rec.hero_image_url || null;
}

export async function getCmsPage(input: { slug: string } | { data: { slug: string } }): Promise<PublicCmsPage | null> {
  const { slug } = "data" in input ? input.data : input;
  if (slugProblem(slug)) return null;
  try {
    const rec = (await pb
      .collection("pages")
      .getFirstListItem(`slug = "${pbEscape(slug)}" && published = true`)) as unknown as RawPageRecord;
    const content = mergeContent(rec);
    const html: Partial<Record<CmsLang, string>> = {};
    const sections: Partial<Record<CmsLang, PageRow[]>> = {};
    for (const l of CMS_LANGS) {
      if (content[l]?.body) html[l] = renderCmsMarkdown(content[l]!.body);
      if (content[l]?.sections?.length) sections[l] = content[l]!.sections;
    }
    return {
      id: rec.id,
      slug: rec.slug,
      heroImage: resolveHero(rec),
      content,
      html,
      sections,
      updatedAt: rec.updated || new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export async function listFooterPages(): Promise<{ slug: string; titles: Partial<Record<CmsLang, string>> }[]> {
  try {
    const rows = (await pb.collection("pages").getFullList({
      filter: "published = true && show_in_footer = true",
      sort: "sort_order,created",
    })) as unknown as RawPageRecord[];
    return rows.map((r) => {
      const c = mergeContent(r);
      const titles: Partial<Record<CmsLang, string>> = {};
      for (const l of CMS_LANGS) if (hasLang(c, l)) titles[l] = c[l]!.title;
      return { slug: r.slug, titles };
    });
  } catch {
    return [];
  }
}

export async function listCmsPagesAdmin(): Promise<AdminCmsSummary[]> {
  assertSales();
  const rows = (await pb.collection("pages").getFullList({ sort: "sort_order,created" })) as unknown as RawPageRecord[];
  return rows.map((r) => {
    const c = mergeContent(r);
    return {
      id: r.id,
      slug: r.slug,
      title: c.et?.title || r.slug,
      published: !!r.published,
      showInFooter: !!r.show_in_footer,
      sortOrder: r.sort_order ?? 0,
      langs: CMS_LANGS.filter((l) => hasLang(c, l)),
      updatedAt: r.updated || new Date().toISOString(),
    };
  });
}

export async function getCmsPageAdmin(input: { id: string } | { data: { id: string } }): Promise<AdminCmsPage | null> {
  assertSales();
  const { id } = "data" in input ? input.data : input;
  if (!id || id === "uus") return null;
  try {
    const rec = (await pb.collection("pages").getOne(id)) as unknown as RawPageRecord;
    return {
      id: rec.id,
      slug: rec.slug,
      published: !!rec.published,
      showInFooter: !!rec.show_in_footer,
      sortOrder: rec.sort_order ?? 0,
      heroImage: resolveHero(rec),
      content: mergeContent(rec),
      updatedAt: rec.updated || new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export async function saveCmsPage(
  input: CmsSave | { data: CmsSave },
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const user = assertSales();
  const parsed = cmsSaveSchema.safeParse("data" in input ? input.data : input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Vigased väljad" };
  }
  const data = parsed.data;

  // Build top-level `sections` map for clean querying & storage in PocketBase `sections` JSON column
  const sectionsByLang: Partial<Record<CmsLang, PageRow[]>> = {};
  for (const l of CMS_LANGS) {
    if (data.content[l]?.sections?.length) {
      sectionsByLang[l] = data.content[l]!.sections;
    }
  }

  const fd = new FormData();
  fd.append("slug", data.slug);
  fd.append("published", String(data.published));
  fd.append("show_in_footer", String(data.showInFooter));
  fd.append("sort_order", String(data.sortOrder));
  fd.append("content", JSON.stringify(data.content));
  fd.append("sections", JSON.stringify(sectionsByLang));
  fd.append("updated_by", user.id);

  if (data.heroImage && data.heroImage.startsWith("data:image/")) {
    const file = await dataUrlToFile(data.heroImage, `${data.slug}-hero.jpg`);
    fd.append("hero_image_file", file);
    fd.append("hero_image_url", "");
  } else if (data.heroImage === null) {
    fd.append("hero_image_file", "");
    fd.append("hero_image_url", "");
  } else {
    fd.append("hero_image_url", data.heroImage);
  }

  try {
    if (data.id) {
      const rec = await pb.collection("pages").update(data.id, fd);
      return { ok: true, id: rec.id };
    }
    fd.append("created_by", user.id);
    const rec = await pb.collection("pages").create(fd);
    return { ok: true, id: rec.id };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Salvestamine ebaõnnestus";
    if (msg.toLowerCase().includes("unique") || msg.includes("slug")) {
      return { ok: false, error: `Aadress /${data.slug} on juba olemas` };
    }
    return { ok: false, error: msg };
  }
}

export async function deleteCmsPage(input: { id: string } | { data: { id: string } }) {
  assertSales();
  const { id } = "data" in input ? input.data : input;
  z.string().min(1).parse(id);
  await pb.collection("pages").delete(id);
  return { ok: true };
}
