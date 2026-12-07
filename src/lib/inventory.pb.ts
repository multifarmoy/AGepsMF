import { queryOptions } from "@tanstack/react-query";
import { pb, assertSales, pbFileUrl } from "./pb";
import { SEED_INVENTORY, type InventoryItem, type InventoryStatus } from "@/content/inventory";

export type ManagedInventoryItem = InventoryItem & {
  fromDb: boolean;
  /** Uploaded PocketBase filenames stored in the record's `files` multi-file field. */
  uploadedFiles: { name: string; url: string; ext: string }[];
  sortOrder: number;
};

export type InventorySaveInput = {
  id?: string;
  group: string;
  code: string;
  title: string;
  status: InventoryStatus;
  note: string;
  links: { label: string; url: string }[];
  newFiles?: File[];
  keepFileNames?: string[];
  sortOrder?: number;
};

function extLabel(filename: string): string {
  const m = /\.([a-z0-9]+)$/i.exec(filename);
  return m ? m[1].toUpperCase() : "FAIL";
}

function mapRecord(r: Record<string, unknown>): ManagedInventoryItem {
  const rec = r as {
    id: string;
    collectionId: string;
    collectionName: string;
    group: string;
    code?: string;
    title: string;
    status: InventoryStatus;
    note?: string;
    files?: string[];
    links?: { label: string; url: string }[];
    sort_order?: number;
  };
  const uploadedFiles = (Array.isArray(rec.files) ? rec.files : []).map((name) => ({
    name,
    url: pbFileUrl(rec, name),
    ext: extLabel(name),
  }));
  const manualLinks = Array.isArray(rec.links) ? rec.links : [];
  const combinedLinks = [
    ...uploadedFiles.map((f) => ({ label: f.ext, url: f.url })),
    ...manualLinks,
  ];
  return {
    id: rec.id,
    fromDb: true,
    group: rec.group,
    code: rec.code ?? "",
    title: rec.title,
    status: rec.status || "kontrollimisel",
    note: rec.note ?? "",
    links: combinedLinks,
    uploadedFiles,
    sortOrder: rec.sort_order ?? 0,
  };
}

function staticFallback(): ManagedInventoryItem[] {
  return SEED_INVENTORY.map((item, i) => ({
    ...item,
    id: `static:${item.id}`,
    fromDb: false,
    uploadedFiles: [],
    sortOrder: i + 1,
  }));
}

export async function listInventoryItems(): Promise<ManagedInventoryItem[]> {
  try {
    const records = await pb.collection("inventory_files").getFullList({ sort: "sort_order,code,title" });
    if (records.length > 0) return records.map((r) => mapRecord(r));
  } catch {
    // fallback when PocketBase is offline or not yet seeded
  }
  return staticFallback();
}

export const inventoryQueryOptions = queryOptions({
  queryKey: ["pb-inventory"],
  queryFn: listInventoryItems,
  staleTime: 30_000,
});

export async function saveInventoryItem(input: InventorySaveInput): Promise<ManagedInventoryItem> {
  assertSales();
  const fd = new FormData();
  fd.append("group", input.group.trim());
  fd.append("code", input.code.trim());
  fd.append("title", input.title.trim());
  fd.append("status", input.status);
  fd.append("note", input.note.trim());
  // Keep only non-PB-file links in manual `links` JSON to avoid duplicating `files`
  const manualOnly = input.links.filter((l) => !l.url.includes("/api/files/"));
  fd.append("links", JSON.stringify(manualOnly));
  fd.append("sort_order", String(input.sortOrder ?? 100));

  if (input.newFiles && input.newFiles.length > 0) {
    for (const file of input.newFiles) fd.append("files+", file);
  }

  const isRealId = !!input.id && !input.id.startsWith("static:");
  const record = isRealId
    ? await pb.collection("inventory_files").update(input.id!, fd)
    : await pb.collection("inventory_files").create(fd);
  return mapRecord(record);
}

export async function updateInventoryStatus(id: string, status: InventoryStatus): Promise<void> {
  assertSales();
  if (id.startsWith("static:")) return;
  await pb.collection("inventory_files").update(id, { status });
}

export async function removeInventoryUploadedFile(id: string, filename: string): Promise<void> {
  assertSales();
  if (id.startsWith("static:")) return;
  await pb.collection("inventory_files").update(id, { "files-": [filename] });
}

export async function deleteInventoryItem(id: string): Promise<void> {
  assertSales();
  if (id.startsWith("static:")) throw new Error("Käivita esmalt andmebaasi alglaadimine (seed-pocketbase.mjs).");
  await pb.collection("inventory_files").delete(id);
}
