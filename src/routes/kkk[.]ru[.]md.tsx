import { createFileRoute } from "@tanstack/react-router";
import { faqMarkdownResponse } from "@/content/faq";

// Russian plain-text copy of the FAQ, from the same source as /kkk.
export const Route = createFileRoute("/kkk.ru.md")({
  server: { handlers: { GET: () => faqMarkdownResponse("ru") } },
});
