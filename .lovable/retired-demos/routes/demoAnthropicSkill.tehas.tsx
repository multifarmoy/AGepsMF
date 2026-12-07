import { createFileRoute } from "@tanstack/react-router";
import { AnthropicLanding } from "@/components/AnthropicDemo";

export const Route = createFileRoute("/demoAnthropicSkill/tehas")({
  head: () => ({ meta: [
    { title: "Estplast Maardu tehas — tootmiskeskne disainikavand" },
    { name: "description", content: "Estplasti tootmiskeskne avalehe kavand: Maardu tehas, kohalik EPS-tootmine, tootevalik ja müügikontakt." },
    { property: "og:title", content: "Estplast — toodetud Maardus" },
    { property: "og:description", content: "Estplasti EPS-soojustusplaatide tehas Maardus ja otsekontakt tootjaga." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: () => <AnthropicLanding factory />,
});