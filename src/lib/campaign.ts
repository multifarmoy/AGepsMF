export const CAMPAIGN_DISCOUNT = 0.1;
export const CAMPAIGN_MIN_GROUPS = 3;

export type GroupId = "vundament" | "sein" | "porand" | "katus";

export const CAMPAIGN_GROUPS: { id: GroupId; title: string; products: { slug: string; name: string }[] }[] = [
  { id: "vundament", title: "Vundament & sokkel", products: [{ slug: "eps-120-perimeeter-pluss", name: "EPS 120 Perimeeter Pluss" }, { slug: "eps-200-perimeeter-w", name: "EPS 200 Perimeeter W" }] },
  { id: "sein", title: "Fassaad & välisseinad", products: [{ slug: "eps-60-silver-fassaad", name: "EPS 60 Silver Fassaad" }, { slug: "eps-60-fassaad", name: "EPS 60 Fassaad" }] },
  { id: "porand", title: "Põrandad", products: [{ slug: "eps-80", name: "EPS 80" }, { slug: "eps-100", name: "EPS 100" }] },
  { id: "katus", title: "Katus & pööning", products: [{ slug: "eps-60", name: "EPS 60" }, { slug: "eps-60-silver", name: "EPS 60 Silver" }] },
];

/** Package discount: -10% only when material for at least 3 groups is ordered together. */
export function packageDiscount(amounts: Partial<Record<GroupId, number>>, selected: GroupId[]) {
  const subtotal = selected.reduce((sum, id) => sum + Math.max(0, amounts[id] ?? 0), 0);
  const active = new Set(selected).size >= CAMPAIGN_MIN_GROUPS;
  const discount = active ? Math.round(subtotal * CAMPAIGN_DISCOUNT * 100) / 100 : 0;
  return { subtotal, active, discount, total: subtotal - discount, missing: Math.max(0, CAMPAIGN_MIN_GROUPS - new Set(selected).size) };
}
