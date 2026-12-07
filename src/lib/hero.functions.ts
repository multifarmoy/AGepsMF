import { z } from "zod";
import { pb, assertSales, dataUrlToFile, isSalesUser, pbFileUrl } from "./pb";
import type { HeroConfig } from "./hero";

const slide = z.object({
  type: z.enum(["image", "video"]),
  url: z.string().max(1_400_000).regex(/^(data:image\/(jpeg|webp|png);base64,|https?:\/\/|\/)/),
  eyebrow: z.string().max(80).optional(),
  headline: z.string().max(160).optional(),
  title: z.string().max(160).optional(),
  hidden: z.boolean().optional(),
});

const schema = z.object({
  mode: z.enum(["slideshow", "shuffle", "single"]),
  seconds: z.number().min(1).max(60),
  singleIndex: z.number().int().min(0),
  slides: z.array(slide).max(30),
});

/** Returns the saved hero setup from PocketBase `hero_slides`, or null when none saved. */
export async function getHeroConfig(): Promise<HeroConfig | null> {
  try {
    const res = await pb.collection("hero_slides").getList(1, 1, { filter: 'key = "hero"' });
    const row = res.items[0] as
      | {
          id: string;
          collectionId: string;
          collectionName: string;
          mode: HeroConfig["mode"];
          seconds: number;
          single_index: number;
          slides: HeroConfig["slides"];
        }
      | undefined;
    if (!row) return null;
    const parsed = schema.safeParse({
      mode: row.mode,
      seconds: row.seconds,
      singleIndex: row.single_index ?? 0,
      slides: row.slides ?? [],
    });
    return parsed.success && parsed.data.slides.some((s) => !s.hidden) ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function canEditHero(): Promise<{ allowed: boolean }> {
  return { allowed: isSalesUser() };
}

export async function saveHeroConfig(input: HeroConfig | { data: HeroConfig }) {
  const user = assertSales();
  const data = schema.parse("data" in input ? input.data : input);
  if (!data.slides.some((s) => !s.hidden)) throw new Error("Vähemalt üks slaid peab olema nähtav");

  // Locate existing singleton record if any
  const existing = await pb
    .collection("hero_slides")
    .getList(1, 1, { filter: 'key = "hero"' })
    .catch(() => ({ items: [] }));
  let rec = existing.items[0];

  // Upload any newly added data-URL images as real PocketBase files first
  const finalSlides = [...data.slides];
  const pendingUploads: { index: number; file: File }[] = [];
  for (let i = 0; i < finalSlides.length; i++) {
    const s = finalSlides[i]!;
    if (s.type === "image" && s.url.startsWith("data:image/")) {
      const file = await dataUrlToFile(s.url, `hero-slide-${Date.now()}-${i}.jpg`);
      pendingUploads.push({ index: i, file });
    }
  }

  if (!rec) {
    rec = await pb.collection("hero_slides").create({
      key: "hero",
      mode: data.mode,
      seconds: data.seconds,
      single_index: data.singleIndex,
      slides: finalSlides.map((s) => (s.url.startsWith("data:") ? { ...s, url: "/images/hero/eps-plaadid.jpg" } : s)),
      updated_by: user.id,
    });
  }

  if (pendingUploads.length > 0) {
    const beforeCount = Array.isArray(rec.uploaded_images) ? rec.uploaded_images.length : 0;
    const fd = new FormData();
    for (const u of pendingUploads) fd.append("uploaded_images+", u.file);
    const updated = await pb.collection("hero_slides").update(rec.id, fd);
    const allFiles = Array.isArray(updated.uploaded_images) ? (updated.uploaded_images as string[]) : [];
    const addedFiles = allFiles.slice(beforeCount);
    pendingUploads.forEach((u, idx) => {
      const filename = addedFiles[idx];
      if (filename) {
        finalSlides[u.index] = { ...finalSlides[u.index]!, url: pbFileUrl(updated, filename) };
      }
    });
  }

  await pb.collection("hero_slides").update(rec.id, {
    mode: data.mode,
    seconds: data.seconds,
    single_index: data.singleIndex,
    slides: finalSlides,
    updated_by: user.id,
  });

  return { ok: true };
}
