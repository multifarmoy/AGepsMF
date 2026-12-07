import PocketBase, { type RecordModel } from "pocketbase";

const envPbUrl =
  (typeof import.meta !== "undefined" &&
    (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_PB_URL) ||
  "";

/**
 * Singleton PocketBase SDK instance.
 * When VITE_PB_URL is blank in production, uses same-origin (`window.location.origin`),
 * which Caddy reverse-proxies (`/api/*`) to the local PocketBase binary.
 */
export const pb = new PocketBase(
  envPbUrl.trim() || (typeof window !== "undefined" ? window.location.origin : "http://127.0.0.1:8090"),
);

// Avoid auto-cancelling concurrent TanStack Query fetches to the same collection.
pb.autoCancellation(false);

export type StaffUserRecord = RecordModel & {
  email: string;
  name?: string;
  role?: "sales" | "";
};

export function currentStaffUser(): StaffUserRecord | null {
  if (!pb.authStore.isValid || !pb.authStore.record) return null;
  return pb.authStore.record as StaffUserRecord;
}

export function isSalesUser(): boolean {
  const u = currentStaffUser();
  return !!u && u.role === "sales";
}

export function assertSales(): StaffUserRecord {
  const u = currentStaffUser();
  if (!u || u.role !== "sales") throw new Error("Forbidden");
  return u;
}

/** Build a public PocketBase file URL for a record's file field, returning "" when empty. */
export function pbFileUrl(record: { id: string; collectionId?: string; collectionName?: string }, filename?: string | null): string {
  if (!filename) return "";
  return pb.files.getURL(record as RecordModel, filename);
}

/** Escape a literal string for safe interpolation inside PocketBase filter expressions (`field = "..."`). */
export function pbEscape(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

/** Convert a data URL (e.g. browser-compressed JPEG) into a Blob/File for native PocketBase file uploads. */
export async function dataUrlToFile(dataUrl: string, filename: string): Promise<File> {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  const ext = blob.type === "image/png" ? "png" : blob.type === "image/webp" ? "webp" : "jpg";
  const safeName = filename.includes(".") ? filename : `${filename}.${ext}`;
  return new File([blob], safeName, { type: blob.type || "image/jpeg" });
}
