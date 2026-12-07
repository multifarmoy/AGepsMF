import { createFileRoute } from "@tanstack/react-router";
import { MATERIALS } from "@/calculator/data";
import { envelopeAnswer } from "@/lib/public-api/envelope";

// Public JSON house-envelope calculator: same schema and server rules as /kalkulaator.
// Also the calculation backend for the standalone calculator app (its Calculator callbacks POST here).
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
const SITE = "https://estplastdemo.lovable.app";
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body, null, 2), { status, headers: { ...CORS, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });

export const Route = createFileRoute("/api/public/v1/envelope")({
  server: {
    handlers: {
      OPTIONS: () => new Response(null, { status: 204, headers: CORS }),
      GET: async () => json({
        name: "Estplast house envelope calculator API",
        description: "POST {\"mode\":\"layers\", …} for a wall/roof/floor/foundation build-up (U-value, insulation m³, packs, Warmotech metres), {\"mode\":\"renovation\", …} for a whole-house before/after transmission estimate, or {\"mode\":\"boards\", …} to compare boards on the same wall (each at the thickness that reaches targetU).",
        example_layers: { mode: "layers", part: "wall", layers: [{ materialId: "brick", mm: 250 }, { materialId: "epsSilver", mm: 200 }], geometry: { grossArea: 200, windowCount: 12, windowW: 1.4, windowH: 1.4, balconies: 0, recessDepth: 1, floorHeight: 2.6, perimeter: 60 }, targetU: 0.17 },
        example_boards: { mode: "boards", layers: [{ materialId: "render", mm: 10 }, { materialId: "eps60", mm: 100 }, { materialId: "brick", mm: 380 }], geometry: { grossArea: 198, windowCount: 0, windowW: 0, windowH: 0, balconies: 0, recessDepth: 0, floorHeight: 2.6, perimeter: 36, openingArea: 29.7 }, targetU: 0.17, boards: ["epsSilver", "eps60", "eps80", "eps100"], indoor: 21, winter: -3 },
        example_renovation: { mode: "renovation", wall: { area: 288, beforeU: 1.2, materialId: "epsSilver", mm: 200 }, others: [{ area: 24, beforeU: 2.7, afterU: 1 }, { area: 200, beforeU: 0.6, afterU: 0.6 }, { area: 200, beforeU: 0.5, afterU: 0.5, temperatureFactor: 0.5 }], indoor: 21, winter: -3 },
        materials: MATERIALS.map((m) => ({ id: m.id, name: m.name, lambda_w_mk: m.lambda, insulation: m.insulation, ...(m.sourceUrl ? { declaration: m.sourceUrl.startsWith("/") ? `https://estplast.ee${m.sourceUrl}` : m.sourceUrl } : {}), ...(m.verify ? { lambda_unconfirmed: true } : {}) })),
        simpler_whole_house_estimate: `${SITE}/api/public/v1/house?length=12&width=9&wall_height=5.2&window_pct=15&wall_u=1.2`,
        openapi: `${SITE}/api/public/openapi.json`,
        open_in_browser: `${SITE}/kalkulaator`,
      }),
      POST: async ({ request }) => {
        if (Number(request.headers.get("content-length") ?? 0) > 100_000) return json({ error: "too_large" }, 413);
        let body: { mode?: unknown } & Record<string, unknown>;
        try { body = await request.json(); } catch { return json({ error: "invalid_json" }, 400); }
        const r = await envelopeAnswer(body);
        return json(r.body, r.status);
      },
    },
  },
});
