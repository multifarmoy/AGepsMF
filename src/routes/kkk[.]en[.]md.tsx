import { createFileRoute } from "@tanstack/react-router";
import { faqMarkdownResponse } from "@/content/faq";

// English plain-text copy of the FAQ, from the same source as /kkk.
export const Route = createFileRoute("/kkk.en.md")({
  server: { handlers: { GET: () => faqMarkdownResponse("en") } },
});
