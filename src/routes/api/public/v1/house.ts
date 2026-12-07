import { createFileRoute } from "@tanstack/react-router";
import { MATERIALS } from "@/calculator/data";
import { HOUSE_EXAMPLE, houseAnswer } from "@/lib/public-api/house";

// Public whole-house estimate for AI assistants: house outline + window share + existing U-values in,
// whole-house U before/after, wall EPS thickness, m³, packs and winter heat loss out.
// GET takes plain query parameters (assistants that can only open links); POST takes the same fields as JSON.
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
const SITE = "https://estplastdemo.lovable.app";
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body, null, 2), { status, headers: { ...CORS, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=300" } });

/** Query/JSON names (snake_case) → calculator fields. */
const FIELDS = {
  length: "length", width: "width", perimeter: "perimeter", wall_height: "wallHeight",
  footprint: "footprint", roof_area: "roofArea", floor_area: "floorArea",
  window_area: "windowArea", window_pct: "windowPct", window_count: "windowCount", window_w: "windowW", window_h: "windowH",
  wall_u: "wallU", material: "material", mm: "mm", target_u: "targetU",
  window_u: "windowU", window_u_after: "windowUAfter", roof_u: "roofU", roof_u_after: "roofUAfter", floor_u: "floorU", floor_u_after: "floorUAfter",
  ground_factor: "groundFactor", indoor: "indoor", winter: "winter",
} as const;
const EXAMPLE = HOUSE_EXAMPLE;

function fromRecord(get: (k: string) => unknown) {
  const out: Record<string, unknown> = {};
  for (const [k, f] of Object.entries(FIELDS)) {
    const v = get(k) ?? get(f);
    if (v === undefined || v === null || v === "") continue;
    out[f] = f === "material" ? String(v) : typeof v === "number" ? v : Number(String(v).replace(",", "."));
  }
  return out;
}
const answer = async (raw: Record<string, unknown>) => { const r = await houseAnswer(raw); return json(r.body, r.status); };

export const Route = createFileRoute("/api/public/v1/house")({
  server: {
    handlers: {
      OPTIONS: () => new Response(null, { status: 204, headers: CORS }),
      GET: async ({ request }) => {
        const q = new URL(request.url).searchParams;
        if (![...q.keys()].length) {
          return json({
            name: "Estplast whole-house insulation estimate API",
            description: "Describe a house (length and width or perimeter, wall height, window share) and its existing U-values; get the whole-house U-value before/after, the EPS thickness that reaches the wall target U, EPS m³ and packs, and winter heat loss. GET with query parameters or POST JSON with the same names.",
            parameters: {
              length: "m", width: "m", perimeter: "m (instead of length+width)", wall_height: "m, default 5.2",
              footprint: "m² (roof and ground floor default to it)", roof_area: "m²", floor_area: "m²",
              window_pct: "% of the gross facade", window_area: "m²", window_count: "pcs (with window_w and window_h in m, also gives Warmotech metres)",
              wall_u: "existing wall U, W/m²K, default 1.2", material: "insulation id, default epsSilver", mm: "EPS thickness; leave out to size it for target_u",
              target_u: "wall target U, default 0.17", window_u: "default 2.7", window_u_after: "if windows are replaced", roof_u: "default 0.6", roof_u_after: "", floor_u: "default 0.5", floor_u_after: "",
              ground_factor: "ground-floor temperature factor, default 0.5", indoor: "°C, default 21", winter: "winter median °C, default -3",
            },
            materials: MATERIALS.filter((x) => x.insulation).map((x) => ({ id: x.id, name: x.name, lambda_w_mk: x.lambda, ...(x.verify ? { lambda_unconfirmed: true } : {}) })),
            example: EXAMPLE,
            openapi: `${SITE}/api/public/openapi.json`,
          });
        }
        return answer(fromRecord((k) => q.get(k) ?? undefined));
      },
      POST: async ({ request }) => {
        if (Number(request.headers.get("content-length") ?? 0) > 20_000) return json({ error: "too_large" }, 413);
        let body: unknown;
        try { body = await request.json(); } catch { return json({ error: "invalid_json" }, 400); }
        if (!body || typeof body !== "object" || Array.isArray(body)) return json({ error: "invalid_input", example: EXAMPLE }, 400);
        const b = body as Record<string, unknown>;
        return answer(fromRecord((k) => b[k]));
      },
    },
  },
});
