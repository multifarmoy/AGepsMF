import { z } from "zod";
import { pb, assertSales, dataUrlToFile, isSalesUser, pbEscape, pbFileUrl } from "./pb";
import type { NewsArticle, NewsTag } from "@/content/news";

export type QuickPostRow = {
  id: string;
  slug: string;
  title: string;
  tag: NewsTag;
  body: string;
  link: string | null;
  image_url: string | null;
  published: boolean;
  created_at: string;
};

function mapRow(r: Record<string, unknown>): QuickPostRow {
  const rec = r as {
    id: string;
    collectionId: string;
    collectionName: string;
    slug: string;
    title: string;
    tag: NewsTag;
    body: string;
    link?: string;
    image_file?: string;
    image_url?: string;
    published?: boolean;
    created?: string;
  };
  const img = rec.image_file ? pbFileUrl(rec, rec.image_file) : rec.image_url || null;
  return {
    id: rec.id,
    slug: rec.slug,
    title: rec.title,
    tag: rec.tag || "uudis",
    body: rec.body || "",
    link: rec.link || null,
    image_url: img,
    published: !!rec.published,
    created_at: rec.created || new Date().toISOString(),
  };
}

/** Quick posts are Estonian-only; the same text is shown in every language. */
export function toArticle(r: QuickPostRow): NewsArticle {
  const paras = r.body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const excerpt = (paras[0] ?? "").slice(0, 200);
  const same = <T,>(v: T) => ({ et: v, en: v, ru: v });
  return {
    slug: r.slug,
    date: r.created_at.slice(0, 10),
    tag: r.tag,
    image: r.image_url ?? undefined,
    title: same(r.title),
    excerpt: same(excerpt),
    body: same(r.link ? [...paras, r.link] : paras),
  };
}

export async function listQuickPosts(): Promise<NewsArticle[]> {
  try {
    const res = await pb.collection("news").getList(1, 50, {
      filter: "published = true",
      sort: "-created",
    });
    return res.items.map((r) => toArticle(mapRow(r)));
  } catch {
    return [];
  }
}

export async function getQuickPost(input: { slug: string } | { data: { slug: string } }): Promise<NewsArticle | null> {
  const { slug } = "data" in input ? input.data : input;
  const clean = z.string().max(120).parse(slug);
  try {
    const rec = await pb
      .collection("news")
      .getFirstListItem(`slug = "${pbEscape(clean)}" && published = true`);
    return toArticle(mapRow(rec));
  } catch {
    return null;
  }
}

const postSchema = z.object({
  title: z.string().trim().min(3).max(160),
  tag: z.enum(["uudis", "artikkel", "juhend"]),
  body: z.string().trim().min(1).max(8000),
  link: z.string().trim().url().max(500).optional().or(z.literal("")),
  image: z.string().max(1_400_000).regex(/^(data:image\/(jpeg|webp|png);base64,|https?:\/\/|\/)/).optional().or(z.literal("")),
});

export function slugify(t: string) {
  return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) || "postitus";
}

export async function listMyQuickPosts(): Promise<{
  allowed: boolean;
  posts: Pick<QuickPostRow, "id" | "slug" | "title" | "created_at" | "published">[];
}> {
  if (!isSalesUser()) return { allowed: false, posts: [] };
  const rows = await pb.collection("news").getFullList({ sort: "-created" });
  return {
    allowed: true,
    posts: rows.map((r) => {
      const m = mapRow(r);
      return { id: m.id, slug: m.slug, title: m.title, created_at: m.created_at, published: m.published };
    }),
  };
}

export async function createQuickPost(
  input: z.infer<typeof postSchema> | { data: z.infer<typeof postSchema> },
): Promise<{ slug: string }> {
  const user = assertSales();
  const data = postSchema.parse("data" in input ? input.data : input);
  const slug = `${slugify(data.title)}-${Date.now().toString(36).slice(-4)}`;

  const fd = new FormData();
  fd.append("slug", slug);
  fd.append("title", data.title);
  fd.append("tag", data.tag);
  fd.append("body", data.body);
  fd.append("link", data.link || "");
  fd.append("published", "true");
  fd.append("created_by", user.id);

  if (data.image && data.image.startsWith("data:image/")) {
    const file = await dataUrlToFile(data.image, `${slug}.jpg`);
    fd.append("image_file", file);
    fd.append("image_url", "");
  } else {
    fd.append("image_url", data.image || "");
  }

  await pb.collection("news").create(fd);
  return { slug };
}

export async function setQuickPostPublished(
  input: { id: string; published: boolean } | { data: { id: string; published: boolean } },
) {
  assertSales();
  const { id, published } = "data" in input ? input.data : input;
  await pb.collection("news").update(id, { published });
  return { ok: true };
}

export async function deleteQuickPost(id: string) {
  assertSales();
  await pb.collection("news").delete(id);
  return { ok: true };
}
