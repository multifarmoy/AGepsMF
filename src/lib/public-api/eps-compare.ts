import { productCatalogue } from "@/content/product-specs";
import { compareInputSchema } from "@/lib/thermal/schema";

/** Public calculator answer shared by the JSON API route and the MCP tool: status + JSON body. */
export type PublicAnswer = { status: number; body: unknown };
const out = (body: unknown, status = 200): PublicAnswer => ({ status, body });
export const SITE = "https://estplastdemo.lovable.app";

const round = (v: number, d: number) => Math.round(v * 10 ** d) / 10 ** d;

export async function epsCompareAnswer(raw: unknown) {
  const parsed = compareInputSchema.safeParse(raw);
  if (!parsed.success) return out({ error: "invalid_input", issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })), products: productCatalogue.map((p) => ({ slug: p.slug, thicknesses_mm: p.thicknesses })), docs: `${SITE}/api/public/openapi.json` }, 400);
  const { compareBoards } = await import("@/lib/thermal/compare.server");
  const r = compareBoards(parsed.data);
  const fig = (x: { U: number; Tsi: number; w: number; kw: number; d30: number; m4: number }) => ({
    u_value_w_m2k: round(x.U, 3), inner_surface_temp_c: round(x.Tsi, 1), heat_loss_w: round(x.w, 0), heating_power_kw: round(x.kw, 2), heat_loss_30_days_kwh: round(x.d30, 0), heat_loss_4_months_kwh: round(x.m4, 0),
  });
  return out({
    publisher: "Estplast Tootmine OÜ — EPS insulation maker, Maardu, Estonia",
    input: parsed.data,
    wall_area_m2: round(r.area, 1),
    boards: r.rows.map((row) => {
      const p = productCatalogue.find((x) => x.slug === row.slug)!;
      return { slug: row.slug, name: p.name, thickness_mm: row.mm, lambda_d_w_mk: p.lambda, compressive_strength_kpa: p.compression, board_size_mm: p.dimensions, product_page: `${SITE}/products/${p.slug}`, ...fig(row) };
    }),
    uninsulated_reference: fig(r.reference),
    method: "EN ISO 6946 steady state, insulation layer only, Rsi 0.13 + Rse 0.04 m²K/W, constant outside temperature; wall area = 2 × (length + width) × height.",
    disclaimer: "Preliminary estimate, not a designer's calculation. Heating cost = kWh × your electricity price.",
    open_in_browser: `${SITE}/vordlus`,
  });
}

