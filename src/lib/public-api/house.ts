import { materialById } from "@/calculator/data";
import { houseInputSchema } from "@/lib/envelope.schema";

/** Public calculator answer shared by the JSON API route and the MCP tool: status + JSON body. */
export type PublicAnswer = { status: number; body: unknown };
const out = (body: unknown, status = 200): PublicAnswer => ({ status, body });
export const SITE = "https://estplastdemo.lovable.app";
export const HOUSE_EXAMPLE = `${SITE}/api/public/v1/house?length=12&width=9&wall_height=5.2&window_pct=15&wall_u=1.2&material=epsSilver&target_u=0.17`;
const EXAMPLE = HOUSE_EXAMPLE;

const r3 = (n: number) => Math.round(n * 1000) / 1000;
const r1 = (n: number) => Math.round(n * 10) / 10;


export async function houseAnswer(raw: Record<string, unknown>) {
  const parsed = houseInputSchema.safeParse(raw);
  if (!parsed.success) {
    return out({ error: "invalid_input", issues: parsed.error.issues.map((i) => ({ path: i.path.map(String).join("."), message: i.message })), example: EXAMPLE, docs: `${SITE}/api/public/openapi.json` }, 400);
  }
  const { calculateHouse, HOUSE_ASSUMPTIONS } = await import("@/calculator/house.server");
  const r = calculateHouse(parsed.data);
  const m = materialById(parsed.data.material);
  const w = r.wholeHouse;
  return out({
    publisher: "Estplast Tootmine OÜ — EPS insulation maker, Maardu, Estonia",
    input: parsed.data,
    house: {
      perimeter_m: r1(r.house.perimeterM), gross_facade_m2: r1(r.house.grossFacadeM2), window_area_m2: r1(r.house.windowAreaM2),
      window_share_percent: r1(r.house.windowSharePercent), net_wall_m2: r1(r.house.netWallM2), roof_m2: r1(r.house.roofM2), ground_floor_m2: r1(r.house.floorM2),
    },
    wall: {
      u_before_w_m2k: r3(r.wall.beforeU), u_after_w_m2k: r3(r.wall.afterU), target_u_w_m2k: r.wall.targetU, meets_target: r.wall.meetsTarget,
      eps_thickness_mm: r.wall.epsMm, eps_thickness_from: r.wall.epsMmFrom,
      board: { id: m.id, name: m.name, lambda_w_mk: m.lambda, ...(m.sourceUrl ? { declaration: m.sourceUrl.startsWith("/") ? `https://estplast.ee${m.sourceUrl}` : m.sourceUrl } : {}), ...(m.verify ? { lambda_unconfirmed: true } : {}) },
    },
    eps_estimate: {
      volume_m3_incl_waste: r1(r.eps.m3), packs: r.eps.packs, sheets_1000x1200: r.eps.sheets, trucks: Math.round(r.eps.trucks * 100) / 100,
      warmotech_window_frame_m: r.eps.warmotechM === null ? null : r1(r.eps.warmotechM),
    },
    whole_house: {
      envelope_area_m2: r1(w.area), u_before_w_m2k: r3(w.beforeU), u_after_w_m2k: r3(w.afterU),
      heat_loss_before_kw: r1(w.beforeKw), heat_loss_after_kw: r1(w.afterKw), saved_kw: r1(w.savedKw), saved_percent: r1(w.savedPercent),
      indoor_c: parsed.data.indoor, winter_median_c: parsed.data.winter,
    },
    notes: r.notes,
    assumptions: { ...HOUSE_ASSUMPTIONS, pack_note: "Pack size is a planning value; sales confirms packs per thickness.", ground_floor_temperature_factor: parsed.data.groundFactor },
    disclaimer: "Preliminary transmission estimate (EN ISO 6946 simplified, area-weighted U). Thermal bridges, ventilation, air leakage and condensation are not included; this is not an energy certificate. A designer confirms the final solution and Estplast sales confirms quantities and prices.",
    open_in_browser: `${SITE}/kalkulaator`,
    ask_for_quote: `${SITE}/kontakt`,
  });
}

