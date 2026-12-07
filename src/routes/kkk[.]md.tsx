import { createFileRoute } from "@tanstack/react-router";
import { faqMarkdownResponse } from "@/content/faq";

// Plain Markdown copy of the FAQ for AI assistants and crawlers, built from the same answers as /kkk.
// Estonian by default; ?lang=en|ru also works (the canonical copies are /kkk.en.md and /kkk.ru.md).
export const Route = createFileRoute("/kkk.md")({
  server: {
    handlers: {
      GET: ({ request }) => {
        const q = new URL(request.url).searchParams.get("lang");
        return faqMarkdownResponse(q === "en" || q === "ru" ? q : "et");
      },
    },
  },
});
