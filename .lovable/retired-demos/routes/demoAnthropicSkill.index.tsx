import { createFileRoute } from "@tanstack/react-router";
import { AnthropicLanding } from "@/components/AnthropicDemo";

export const Route = createFileRoute("/demoAnthropicSkill/")({
  head: () => ({ meta: [
    { title: "Estplast EPS-soojustus — materjalikeskne disainikavand" },
    { name: "description", content: "Estplasti materjalikeskne avalehe kavand: EPS-soojustus hoone igale osale, dokumendid ja otsekontakt tootjaga." },
    { property: "og:title", content: "Estplast — EPS-soojustus" },
    { property: "og:description", content: "Leia sobiv EPS-plaat ja räägi otse Estplasti müügimeeskonnaga." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: () => <AnthropicLanding />,
});