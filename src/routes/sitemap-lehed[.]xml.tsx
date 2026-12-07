import { createFileRoute } from "@tanstack/react-router";

const SITE = "https://estplastdemo.lovable.app";

// Second sitemap listing the pages staff create in the dashboard, so new pages reach Google without a developer.
export const Route = createFileRoute("/sitemap-lehed.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { listPublishedSlugs } = await import("@/lib/cms.functions");
        const rows = await listPublishedSlugs();
        const urls = rows.map((r) => `  <url><loc>${SITE}/${r.slug}</loc><lastmod>${r.updated_at.slice(0, 10)}</lastmod><changefreq>monthly</changefreq><priority>0.6</priority></url>`).join("\n");
        return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
          headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=600" },
        });
      },
    },
  },
});
