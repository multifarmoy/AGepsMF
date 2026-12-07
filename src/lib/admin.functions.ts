import { pb, assertSales, currentStaffUser } from "./pb";

/** Whether the signed-in PocketBase account has the sales role. */
export async function getAdminAccess(): Promise<{ allowed: boolean; email: string | null }> {
  const user = currentStaffUser();
  if (!user) return { allowed: false, email: null };
  try {
    const refreshed = await pb.collection("users").authRefresh();
    const rec = refreshed.record as { email?: string; role?: string };
    return { allowed: rec.role === "sales", email: rec.email ?? null };
  } catch {
    pb.authStore.clear();
    return { allowed: false, email: null };
  }
}

/** Overview tile counts for Töölaud (PocketBase collections + Plausible analytics link). */
export async function getAdminOverview() {
  assertSales();
  const weekIso = new Date(Date.now() - 7 * 86400_000).toISOString().replace("T", " ").slice(0, 19);

  const countOf = async (collection: string, filter = "") => {
    try {
      const res = await pb.collection(collection).getList(1, 1, { filter, fields: "id" });
      return res.totalItems;
    } catch {
      return 0;
    }
  };

  const [newInquiries, contactWeek, contactAll, posts, productsCount, inventoryCount, pagesCount, heroList] =
    await Promise.all([
      countOf("inquiries", 'status = "new"'),
      countOf("inquiries", `kind = "contact" && created >= "${weekIso}"`),
      countOf("inquiries", 'kind = "contact"'),
      countOf("news", "published = true"),
      countOf("products"),
      countOf("inventory_files"),
      countOf("pages"),
      pb
        .collection("hero_slides")
        .getList(1, 1, { filter: 'key = "hero"' })
        .catch(() => ({ items: [] })),
    ]);

  const heroRow = heroList.items[0] as { slides?: unknown[]; updated?: string } | undefined;
  const heroSlides = Array.isArray(heroRow?.slides) ? heroRow.slides.length : null;
  const heroUpdated = heroRow?.updated ?? null;

  return {
    newInquiries,
    contactWeek,
    contactAll,
    posts,
    productsCount,
    inventoryCount,
    pagesCount,
    heroSlides,
    heroUpdated,
  };
}

export type ContactMessageRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  created_at: string;
};

/** Latest contact-form messages from PocketBase `inquiries` (kind="contact"). */
export async function listContactMessages(): Promise<ContactMessageRow[]> {
  assertSales();
  const records = await pb.collection("inquiries").getFullList({
    filter: 'kind = "contact"',
    sort: "-created",
  });
  return records.map((r) => ({
    id: r.id,
    name: String(r.name ?? ""),
    email: String(r.email ?? ""),
    phone: String(r.phone ?? ""),
    message: String(r.message ?? ""),
    created_at: String(r.created ?? new Date().toISOString()),
  }));
}
