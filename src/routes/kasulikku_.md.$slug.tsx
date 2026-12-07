import { createFileRoute } from "@tanstack/react-router";
import { GUIDES } from "@/lib/guides.functions";

// Plain Markdown view of a guide: text/plain so every browser shows it instead of downloading.
export const Route = createFileRoute("/kasulikku_/md/$slug")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        if (!Object.hasOwn(GUIDES, params.slug)) return new Response("Not found", { status: 404 });
        const { readGuideMarkdown } = await import("@/lib/guide-raw.server");
        const q = new URL(request.url).searchParams.get("lang");
        const lang = q === "en" || q === "ru" || q === "lv" ? q : null;
        const text = await readGuideMarkdown(params.slug, lang);
        if (text == null) return new Response("Not found", { status: 404 });
        return new Response(text, {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Content-Disposition": `inline; filename="${params.slug}${lang ? `.${lang}` : ""}.md"`,
            "Cache-Control": "public, max-age=3600",
            "X-Robots-Tag": "noindex",
          },
        });
      },
    },
  },
});
