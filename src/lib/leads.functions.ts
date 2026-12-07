import { pb, assertSales } from "./pb";
import { LEAD_STATUSES, type LeadStatus } from "./leads";

export type SalesLead = {
  id: string;
  created_at: string;
  name: string;
  email: string;
  phone: string;
  delivery_location: string;
  note: string;
  source: string;
  product_slug: string | null;
  product_name: string | null;
  calculation_summary: string;
  status: LeadStatus;
  status_updated_at: string;
};

export async function listSalesLeads(): Promise<{ allowed: boolean; leads: SalesLead[] }> {
  assertSales();
  const records = await pb.collection("inquiries").getFullList({
    filter: 'kind = "product"',
    sort: "-created",
  });
  const leads: SalesLead[] = records.map((r) => ({
    id: r.id,
    created_at: String(r.created ?? new Date().toISOString()),
    name: String(r.name ?? ""),
    email: String(r.email ?? ""),
    phone: String(r.phone ?? ""),
    delivery_location: String(r.delivery_location ?? ""),
    note: String(r.message ?? ""),
    source: r.product_name ? `Toode: ${r.product_name}` : "Tootepäring",
    product_slug: r.product_slug ? String(r.product_slug) : null,
    product_name: r.product_name ? String(r.product_name) : null,
    calculation_summary: String(r.product_summary ?? ""),
    status: (LEAD_STATUSES.includes(r.status as LeadStatus) ? r.status : "new") as LeadStatus,
    status_updated_at: String(r.status_updated_at || r.updated || r.created || ""),
  }));
  return { allowed: true, leads };
}

export async function updateLeadStatus(input: { id: string; status: LeadStatus } | { data: { id: string; status: LeadStatus } }) {
  assertSales();
  const { id, status } = "data" in input ? input.data : input;
  if (!LEAD_STATUSES.includes(status)) throw new Error("Invalid status");
  const updated = await pb.collection("inquiries").update(id, {
    status,
    status_updated_at: new Date().toISOString(),
  });
  return {
    id: updated.id,
    status: updated.status as LeadStatus,
    status_updated_at: String(updated.status_updated_at || updated.updated),
  };
}