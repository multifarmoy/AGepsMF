import { createFileRoute } from "@tanstack/react-router";
import { warmotechAnswer, type Lang } from "@/lib/public-api/warmotech";

// Public JSON calculator for AI assistants and integrations: window sizes in, Warmotech quantities out.
// GET works with plain query parameters (for assistants that can only open links); POST takes JSON.
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};
const SITE = "https://estplastdemo.lovable.app";
const answer = async (raw: unknown, lang: Lang) => { const r = await warmotechAnswer(raw, lang); return json(r.body, r.status); };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body, null, 2), { status, headers: { ...CORS, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=300" } });

/** "A1:1200x1400x4,900x1400x2" → openings. */
function openingsFromQuery(s: string) {
  return s.split(/[,;\s]+/).filter(Boolean).map((part, i) => {
    const m = /^(?:([^:]{1,40}):)?(\d{2,5})[x×*](\d{2,5})(?:[x×*](\d{1,5}))?$/i.exec(part);
    if (!m) throw new Error(`Cannot read opening "${part}" — use WIDTHxHEIGHTxQTY in mm, e.g. 1200x1400x4`);
    return { label: m[1] ?? `W${i + 1}`, width: Number(m[2]), height: Number(m[3]), qty: Number(m[4] ?? 1) };
  });
}

const langOf = (v: string | null): Lang => (v === "et" || v === "ru" ? v : "en");

export const Route = createFileRoute("/api/public/v1/warmotech")({
  server: {
    handlers: {
      OPTIONS: () => new Response(null, { status: 204, headers: CORS }),
      GET: async ({ request }) => {
        const q = new URL(request.url).searchParams;
        const list = q.get("openings");
        if (!list) {
          return json({
            name: "Estplast Warmotech optimator API",
            description: "Estimate Warmotech PRO/PRO+ or M FRAME profiles, screws, adhesive and brackets for a list of window openings. Profile lengths sold: PRO/PRO+ 1215, 2370, 2750 mm; M FRAME 2750 mm (pass lengths=2750,1215 to restrict or add a special-order length). Offcuts are joined (every part ≥ 300 mm) only when that buys less profile; joins=false cuts whole pieces. M FRAME: corner=auto|horizontal_sill|vertical_jamb. PRO/PRO+: supports=true|false adds 150 mm supports (2 per window; default only on walls where the manual requires them). edges=bottom profiles only the bottom edge (levelling beam on vertical supports, always cut; support_mm=150–600).",
            example_get: `${SITE}/api/public/v1/warmotech?system=pro&kind=pro_plus&height=80&wall=concrete&openings=A1:1200x1400x4,A2:900x1400x2`,
            example_post: { system: "mframe", width: 150, gap: 15, openings: [{ label: "A1", width: 1200, height: 1400, qty: 4 }] },
            openapi: `${SITE}/api/public/openapi.json`,
          });
        }
        let openings;
        try { openings = openingsFromQuery(list); } catch (e) { return json({ error: "invalid_input", message: (e as Error).message }, 400); }
        const num = (k: string) => (q.get(k) == null ? undefined : Number(q.get(k)));
        const bool = (k: string) => { const v = q.get(k); return v == null ? undefined : v === "true" || v === "1" ? true : v === "false" || v === "0" ? false : (v as unknown as boolean); };
        return answer({
          system: q.get("system") ?? "pro", openings,
          kind: q.get("kind") ?? undefined, height: num("height"), wall: q.get("wall") ?? undefined,
          width: num("width"), gap: num("gap"), kerf: num("kerf"),
          lengths: q.get("lengths") ? q.get("lengths")!.split(/[,;\s]+/).filter(Boolean).map(Number) : undefined,
          joins: bool("joins"), corner: q.get("corner") ?? undefined, supports: bool("supports"), edges: q.get("edges") ?? undefined, supportMm: num("support_mm"),
        }, langOf(q.get("lang")));
      },
      POST: async ({ request }) => {
        if (Number(request.headers.get("content-length") ?? 0) > 1_000_000) return json({ error: "too_large" }, 413);
        let body: unknown;
        try { body = await request.json(); } catch { return json({ error: "invalid_json" }, 400); }
        const lang = langOf(body && typeof body === "object" && "lang" in body ? String((body as { lang: unknown }).lang) : null);
        return answer(body, lang);
      },
    },
  },
});
