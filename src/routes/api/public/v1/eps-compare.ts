import { createFileRoute } from "@tanstack/react-router";
import { productCatalogue } from "@/content/product-specs";
import { epsCompareAnswer } from "@/lib/public-api/eps-compare";

// Public JSON board comparison for AI assistants: same schema and server rules as /vordlus.
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
const SITE = "https://estplastdemo.lovable.app";
const answer = async (raw: unknown) => { const r = await epsCompareAnswer(raw); return json(r.body, r.status); };
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body, null, 2), { status, headers: { ...CORS, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=300" } });
/** "eps-60:100,eps-100:150" → boards. */
function boardsFromQuery(s: string) {
  return s.split(/[,;\s]+/).filter(Boolean).map((part) => {
    const [slug, mm] = part.split(":");
    return { slug, mm: Number(mm ?? 100) };
  });
}

export const Route = createFileRoute("/api/public/v1/eps-compare")({
  server: {
    handlers: {
      OPTIONS: () => new Response(null, { status: 204, headers: CORS }),
      GET: async ({ request }) => {
        const q = new URL(request.url).searchParams;
        const boards = q.get("boards");
        if (!boards) {
          return json({
            name: "Estplast EPS board comparison API",
            description: "Compare up to four Estplast EPS boards on a simple house wall: U-value, inner surface temperature, heat loss and heating power.",
            example_get: `${SITE}/api/public/v1/eps-compare?boards=eps-60:100,eps-60-silver-fassaad:100&inside=23&outside=-5&length=10&width=7&height=2.5`,
            products: productCatalogue.map((p) => ({ slug: p.slug, name: p.name, thicknesses_mm: p.thicknesses })),
            openapi: `${SITE}/api/public/openapi.json`,
          });
        }
        const num = (k: string, d: number) => (q.get(k) == null ? d : Number(q.get(k)));
        return answer({ inside: num("inside", 23), outside: num("outside", -5), length: num("length", 10), width: num("width", 7), height: num("height", 2.5), boards: boardsFromQuery(boards), ...(q.get("reference_u") ? { referenceU: Number(q.get("reference_u")) } : {}) });
      },
      POST: async ({ request }) => {
        if (Number(request.headers.get("content-length") ?? 0) > 100_000) return json({ error: "too_large" }, 413);
        try { return await answer(await request.json()); } catch { return json({ error: "invalid_json" }, 400); }
      },
    },
  },
});
