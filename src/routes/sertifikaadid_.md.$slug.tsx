import { createFileRoute } from "@tanstack/react-router";
import { declarationFor, declarationMarkdown } from "@/content/certificates";
import { isSiteLang } from "@/lib/lang-path";

export const Route = createFileRoute("/sertifikaadid_/md/$slug")({
  server: { handlers: { GET: ({ params, request }) => {
    const d = declarationFor(params.slug);
    if (!d) return new Response("Not found", { status: 404 });
    const url = new URL(request.url);
    const lang = url.searchParams.get("lang");
    return new Response(declarationMarkdown(d, url.origin, isSiteLang(lang) ? lang : "et"), { headers: { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
  } } },
});