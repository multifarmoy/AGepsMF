import { ITEM, NOTE, SOURCES, UNIT } from "@/lib/warmotech/labels";
import { warmotechInputSchema } from "@/lib/warmotech/schema";
import type { CutSummary, PurchaseOption } from "@/lib/warmotech/types";
export type Lang = "et" | "en" | "ru";

/** Public calculator answer shared by the JSON API route and the MCP tool: status + JSON body. */
export type PublicAnswer = { status: number; body: unknown };
const out = (body: unknown, status = 200): PublicAnswer => ({ status, body });
export const SITE = "https://estplastdemo.lovable.app";

const summary = (c: CutSummary) => ({ profiles_by_length: c.purchase.map((p) => ({ length_mm: p.length, count: p.count })), profiles_to_buy: c.bars, profile_bought_m: c.purchasedMm / 1000, offcut_waste_percent: c.wastePct, joints: c.joints });
const option = (o: PurchaseOption) => ({
  lengths_mm: o.lengths, profiles_by_length: o.purchase.map((p) => ({ length_mm: p.length, count: p.count })),
  profiles_to_buy: o.bars, profile_bought_m: o.purchasedMm / 1000, offcut_waste_percent: o.wastePct, joints: o.joints,
});

export async function warmotechAnswer(raw: unknown, lang: Lang) {
  const parsed = warmotechInputSchema.safeParse(raw);
  if (!parsed.success) return out({ error: "invalid_input", issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })), docs: `${SITE}/api/public/openapi.json` }, 400);
  const { calculateWarmotech } = await import("@/lib/warmotech/engine.server");
  const r = calculateWarmotech(parsed.data);
  return out({
    publisher: "Estplast Tootmine OÜ — Warmotech sales in Estonia",
    input: parsed.data,
    result: {
      profiles_to_buy: r.bars, profiles_by_length: r.purchase.map((p) => ({ length_mm: p.length, count: p.count })),
      allowed_lengths_mm: r.lengths, profile_bought_m: r.purchasedMm / 1000, windows: r.openings,
      profile_needed_m: Math.round(r.demandMm) / 1000, offcut_waste_percent: r.wastePct, joints: r.joints,
      reusable_offcuts_mm: r.leftoversMm, u_value_w_m2k: r.uValue,
      ...(r.strategy ? {
        corner_layout: r.strategy.best, other_layout_profiles: r.strategy.otherBars, recommended_corner_layout: r.strategy.recommended,
        corner_layouts: Object.fromEntries(Object.entries(r.strategy.layouts).map(([k, c]) => [k, summary(c)])),
      } : { corner_layout: "fixed: bottom and top run 80 mm past each side (PRO/PRO+ instructions §3, §7)" }),
      joints_min_part_mm: r.minJointPartMm,
      ...(r.wholeOnly ? { whole_pieces_only: summary(r.wholeOnly), joining_saves_profile_m: Math.round(r.wholeOnly.purchasedMm - r.purchasedMm) / 1000 } : {}),
      ...(r.screwLength ? { wall_screw_min_length_mm: r.screwLength } : {}),
      ...(r.supports !== undefined ? { supports_required: r.supports, supports_cut: r.supportCount ?? 0, support_length_mm: r.supportMm ?? 150, edges_profiled: r.edges ?? "frame" } : {}),
    },
    ...(r.options ? {
      recommended_purchase: {
        lowest_waste_mix: option(r.options.mix),
        single_length: option(r.options.single),
        mix_saves_profile_m: Math.round(r.options.single.purchasedMm - r.options.mix.purchasedMm) / 1000,
        note: "lowest_waste_mix mixes every length sold; single_length uses only the longest bar (one article code on site). Pass lengths= to calculate either one.",
      },
    } : {}),
    parts_list: r.bom.map((l) => ({ id: l.id, name: ITEM[l.id]?.[lang], spec: l.spec ?? null, quantity: l.qty, unit: UNIT[l.unit][lang], note: NOTE[l.id]?.[lang] ?? null })),
    cut_pieces: r.pieces,
    cutting_plan: r.patterns,
    source: SOURCES[r.system],
    disclaimer: "Preliminary estimate from Warmotech's installation instructions; Estplast sales confirms final quantities and prices. Quantities null = the manuals give no count (see note).",
    open_in_browser: `${SITE}/warmotech/optimaator`,
    ask_for_quote: `${SITE}/kontakt`,
  });
}

