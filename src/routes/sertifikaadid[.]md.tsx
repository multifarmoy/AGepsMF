import { createFileRoute } from "@tanstack/react-router";
import { certificatesMarkdown } from "@/content/certificates";
import { isSiteLang } from "@/lib/lang-path";

// Plain Markdown copy of /sertifikaadid for AI assistants and crawlers (shown in the browser, not downloaded).
export const Route = createFileRoute("/sertifikaadid.md")({
  server: {
    handlers: {
      GET: ({ request }) => {
        const url = new URL(request.url);
        const lang = url.searchParams.get("lang");
        return new Response(certificatesMarkdown(url.origin, isSiteLang(lang) ? lang : "et"), {
        headers: { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "public, max-age=3600" },
      }); },
    },
  },
});
