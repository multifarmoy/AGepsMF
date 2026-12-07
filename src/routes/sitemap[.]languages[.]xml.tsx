import { createFileRoute } from "@tanstack/react-router";
import etSitemap from "../../public/sitemap.xml?raw";
import { languageSitemap } from "@/lib/lang-path";

// Latvian, Russian and English addresses of every page in the main sitemap, built from it so the two never drift.
export const Route = createFileRoute("/sitemap.languages.xml")({
  server: {
    handlers: {
      GET: () => new Response(languageSitemap(etSitemap), {
        headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
      }),
    },
  },
});
