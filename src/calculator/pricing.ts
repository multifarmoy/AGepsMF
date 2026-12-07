/** Estonian VAT (käibemaks), % — applied to the user-entered net prices in the project BOM. */
export const VAT_PCT = 24;

/** One BOM line; `price` is the user's net unit price in euros (NaN/0 = not priced yet). */
export type PriceLine = { id: string; name: string; qty: number; unit: string; price: number; note?: string; /** Building part the line belongs to (Sein, Katus…). */ tag?: string };

const cents = (v: number) => Math.round(v * 100) / 100;

/** Line sums, net total, VAT and total with VAT, rounded to cents. Unpriced lines count as 0. */
export function bomTotals(lines: PriceLine[], vatPct = VAT_PCT) {
  const rows = lines.map((l) => ({ ...l, sum: Number.isFinite(l.qty) && Number.isFinite(l.price) && l.price > 0 ? cents(l.qty * l.price) : 0 }));
  const net = cents(rows.reduce((s, r) => s + r.sum, 0));
  const vat = cents((net * vatPct) / 100);
  return { rows, net, vat, total: cents(net + vat), priced: rows.filter((r) => r.sum > 0).length };
}
