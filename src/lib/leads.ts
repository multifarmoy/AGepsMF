export const LEAD_STATUSES = ["new", "contacted", "quoted", "won", "lost"] as const;
export type LeadStatus = typeof LEAD_STATUSES[number];
export const LEAD_LABELS: Record<LeadStatus, string> = { new: "New", contacted: "Contacted", quoted: "Quoted", won: "Won", lost: "Lost" };

export function leadsCsv(rows: { id: string; created_at: string; name: string; email: string; phone: string; delivery_location: string; note: string; status: string; source: string; calculation_summary: string }[]) {
  const cell = (value: string) => `"${(/^[\s]*[=+@\-]/.test(value) ? "'" + value : value).replace(/"/g, '""')}"`;
  const headers = ["ID", "Created", "Name", "Email", "Phone", "Delivery location", "Status", "Source", "Note", "Calculation"];
  return "\uFEFF" + [headers, ...rows.map((row) => [row.id, row.created_at, row.name, row.email, row.phone, row.delivery_location, row.status, row.source, row.note, row.calculation_summary])].map((row) => row.map(cell).join(",")).join("\r\n");
}