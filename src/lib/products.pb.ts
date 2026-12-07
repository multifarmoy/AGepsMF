import { queryOptions } from "@tanstack/react-query";
import { pb, assertSales, pbFileUrl } from "./pb";
import { productCatalogue, type EpsProduct } from "@/content/product-specs";
import { finnfoamXps, finnfoamXpsI18n, type XpsProduct } from "@/content/finnfoam-xps";
import { FINNFOAM_XPS_IMAGES } from "@/content/finnfoam-product-images";
import type { EpsPackage } from "@/content/product-packaging";

export type ProductBrand = "eps" | "finnfoam_xps";

export type ManagedProduct = {
  id: string; // PocketBase record ID (or "static:<brand>:<slug>" when falling back)
  fromDb: boolean;
  brand: ProductBrand;
  slug: string;
  name: string;
  category: string;
  use: string;
  useI18n: { en?: string; ru?: string; lv?: string };
  edge: string;
  edgeI18n: { en?: string; ru?: string; lv?: string };
  variants: string[];
  /** Stored as string to preserve both numeric EPS λD ("0.039") and Finnfoam ranges ("0,034–0,038"). */
  lambdaD: string;
  compressionKPa: number | null;
  dimensions: string;
  thicknesses: number[];
  thicknessesText: string;
  packages: EpsPackage[];
  note: string;
  imageUrl: string;
  technicalPdfUrl: string;
  sourceUrl: string;
  verifiedAt: string;
  sortOrder: number;
};

export type ProductInput = {
  id?: string;
  brand: ProductBrand;
  slug: string;
  name: string;
  category?: string;
  use: string;
  useI18n?: { en?: string; ru?: string; lv?: string };
  edge?: string;
  edgeI18n?: { en?: string; ru?: string; lv?: string };
  variants?: string[];
  lambdaD?: string;
  compressionKPa?: number | null;
  dimensions: string;
  thicknesses?: number[];
  thicknessesText?: string;
  packages?: EpsPackage[];
  note?: string;
  imageUrl?: string;
  imageFile?: File | null;
  technicalPdfUrl?: string;
  technicalPdfFile?: File | null;
  sourceUrl?: string;
  verifiedAt?: string;
  sortOrder?: number;
};

function staticFallbackProducts(): ManagedProduct[] {
  const eps: ManagedProduct[] = productCatalogue.map((p, i) => ({
    id: `static:eps:${p.slug}`,
    fromDb: false,
    brand: "eps",
    slug: p.slug,
    name: p.name,
    category: p.category,
    use: p.use,
    useI18n: {},
    edge: "",
    edgeI18n: {},
    variants: [],
    lambdaD: String(p.lambda),
    compressionKPa: p.compression,
    dimensions: p.dimensions,
    thicknesses: p.thicknesses,
    thicknessesText: `${p.thicknesses.join(" / ")} mm`,
    packages: p.packages,
    note: p.note ?? "",
    imageUrl: p.img,
    technicalPdfUrl: p.technicalPdf,
    sourceUrl: "",
    verifiedAt: p.verifiedAt,
    sortOrder: i + 1,
  }));
  const xps: ManagedProduct[] = finnfoamXps.map((p, i) => {
    const tr = finnfoamXpsI18n[p.slug];
    return {
      id: `static:finnfoam_xps:${p.slug}`,
      fromDb: false,
      brand: "finnfoam_xps",
      slug: p.slug,
      name: p.name,
      category: "finnfoam",
      use: p.use,
      useI18n: tr ? { en: tr.en.use, ru: tr.ru.use, lv: tr.lv.use } : {},
      edge: p.edge,
      edgeI18n: tr ? { en: tr.en.edge, ru: tr.ru.edge, lv: tr.lv.edge } : {},
      variants: p.variants,
      lambdaD: p.lambdaDeclared ?? "",
      compressionKPa: p.compressionKPa,
      dimensions: p.dimensions,
      thicknesses: [],
      thicknessesText: p.thicknesses,
      packages: [],
      note: "",
      imageUrl: FINNFOAM_XPS_IMAGES[p.slug] ?? "",
      technicalPdfUrl: "",
      sourceUrl: p.sourceUrl,
      verifiedAt: "2026-10-26",
      sortOrder: 100 + i + 1,
    };
  });
  return [...eps, ...xps];
}

function mapRecord(r: Record<string, unknown>): ManagedProduct {
  const rec = r as {
    id: string;
    collectionId: string;
    collectionName: string;
    brand: ProductBrand;
    slug: string;
    name: string;
    category?: string;
    use?: string;
    use_i18n?: { en?: string; ru?: string; lv?: string };
    edge?: string;
    edge_i18n?: { en?: string; ru?: string; lv?: string };
    variants?: string[];
    lambda_d?: string;
    compression_kpa?: number | null;
    dimensions?: string;
    thicknesses?: number[];
    thicknesses_text?: string;
    packages?: EpsPackage[];
    note?: string;
    image_file?: string;
    image_url?: string;
    technical_pdf_file?: string;
    technical_pdf_url?: string;
    source_url?: string;
    verified_at?: string;
    sort_order?: number;
  };
  const img = rec.image_file ? pbFileUrl(rec, rec.image_file) : rec.image_url || "";
  const pdf = rec.technical_pdf_file ? pbFileUrl(rec, rec.technical_pdf_file) : rec.technical_pdf_url || "";
  return {
    id: rec.id,
    fromDb: true,
    brand: rec.brand,
    slug: rec.slug,
    name: rec.name,
    category: rec.category ?? "",
    use: rec.use ?? "",
    useI18n: rec.use_i18n ?? {},
    edge: rec.edge ?? "",
    edgeI18n: rec.edge_i18n ?? {},
    variants: Array.isArray(rec.variants) ? rec.variants : [],
    lambdaD: rec.lambda_d ?? "",
    compressionKPa: typeof rec.compression_kpa === "number" && rec.compression_kpa > 0 ? rec.compression_kpa : null,
    dimensions: rec.dimensions ?? "",
    thicknesses: Array.isArray(rec.thicknesses) ? rec.thicknesses.map(Number).filter((n) => Number.isFinite(n) && n > 0) : [],
    thicknessesText: rec.thicknesses_text ?? "",
    packages: Array.isArray(rec.packages) ? rec.packages : [],
    note: rec.note ?? "",
    imageUrl: img,
    technicalPdfUrl: pdf,
    sourceUrl: rec.source_url ?? "",
    verifiedAt: rec.verified_at ?? "",
    sortOrder: rec.sort_order ?? 0,
  };
}

/** Fetch all products from PocketBase; gracefully falls back to bundled static catalog when DB is empty/unreachable. */
export async function listManagedProducts(): Promise<ManagedProduct[]> {
  try {
    const records = await pb.collection("products").getFullList({ sort: "sort_order,name" });
    if (records.length > 0) return records.map((r) => mapRecord(r));
  } catch {
    // PocketBase offline or unseeded — fall back cleanly to static catalog
  }
  return staticFallbackProducts();
}

export const productsQueryOptions = queryOptions({
  queryKey: ["pb-products"],
  queryFn: listManagedProducts,
  staleTime: 60_000,
});

/** Convert a ManagedProduct (brand="eps") into the legacy EpsProduct view shape used by /products & /products/$slug. */
export function toEpsView(p: ManagedProduct): EpsProduct {
  const numLambda = Number(String(p.lambdaD).replace(",", "."));
  return {
    slug: p.slug,
    name: p.name,
    category: (p.category || "fassaad") as EpsProduct["category"],
    use: p.use,
    img: p.imageUrl || "/assets/legacy/images/EPS-60.jpg",
    lambda: Number.isFinite(numLambda) && numLambda > 0 ? numLambda : 0.039,
    compression: p.compressionKPa ?? 60,
    dimensions: p.dimensions || "1000 × 1200",
    thicknesses: p.thicknesses.length ? p.thicknesses : [50, 100, 150],
    pdfName: p.name,
    packages: p.packages,
    note: p.note || undefined,
    technicalPdf: p.technicalPdfUrl || "",
    verifiedAt: p.verifiedAt || new Date().toISOString().slice(0, 10),
  };
}

/** Convert a ManagedProduct (brand="finnfoam_xps") into the XpsProduct shape used by Finnfoam views. */
export function toXpsView(p: ManagedProduct): XpsProduct & { imageUrl: string } {
  return {
    slug: p.slug,
    name: p.name,
    edge: p.edge,
    use: p.use,
    variants: p.variants,
    dimensions: p.dimensions,
    thicknesses: p.thicknessesText,
    lambdaDeclared: p.lambdaD || null,
    compressionKPa: p.compressionKPa,
    sourceUrl: p.sourceUrl,
    imageUrl: p.imageUrl || FINNFOAM_XPS_IMAGES[p.slug] || "",
  };
}

function toFormData(input: ProductInput): FormData {
  const fd = new FormData();
  fd.append("brand", input.brand);
  fd.append("slug", input.slug.trim().toLowerCase());
  fd.append("name", input.name.trim());
  fd.append("category", input.category ?? "");
  fd.append("use", input.use.trim());
  fd.append("use_i18n", JSON.stringify(input.useI18n ?? {}));
  fd.append("edge", input.edge?.trim() ?? "");
  fd.append("edge_i18n", JSON.stringify(input.edgeI18n ?? {}));
  fd.append("variants", JSON.stringify(input.variants ?? []));
  fd.append("lambda_d", input.lambdaD?.trim() ?? "");
  if (input.compressionKPa != null && Number.isFinite(input.compressionKPa)) {
    fd.append("compression_kpa", String(input.compressionKPa));
  } else {
    fd.append("compression_kpa", "0");
  }
  fd.append("dimensions", input.dimensions.trim());
  fd.append("thicknesses", JSON.stringify(input.thicknesses ?? []));
  fd.append("thicknesses_text", input.thicknessesText?.trim() ?? "");
  fd.append("packages", JSON.stringify(input.packages ?? []));
  fd.append("note", input.note?.trim() ?? "");
  fd.append("image_url", input.imageUrl?.trim() ?? "");
  fd.append("technical_pdf_url", input.technicalPdfUrl?.trim() ?? "");
  fd.append("source_url", input.sourceUrl?.trim() ?? "");
  fd.append("verified_at", input.verifiedAt?.trim() || new Date().toISOString().slice(0, 10));
  fd.append("sort_order", String(input.sortOrder ?? 50));
  if (input.imageFile) fd.append("image_file", input.imageFile);
  if (input.technicalPdfFile) fd.append("technical_pdf_file", input.technicalPdfFile);
  return fd;
}

export async function saveManagedProduct(input: ProductInput): Promise<ManagedProduct> {
  assertSales();
  const fd = toFormData(input);
  const isRealId = !!input.id && !input.id.startsWith("static:");
  const record = isRealId
    ? await pb.collection("products").update(input.id!, fd)
    : await pb.collection("products").create(fd);
  return mapRecord(record);
}

export async function deleteManagedProduct(id: string): Promise<void> {
  assertSales();
  if (id.startsWith("static:")) throw new Error("Käivita esmalt andmebaasi alglaadimine (seed-pocketbase.mjs).");
  await pb.collection("products").delete(id);
}
