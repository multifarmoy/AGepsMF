import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AnthropicDemoLayout } from "@/components/AnthropicDemo";

export const Route = createFileRoute("/demoAnthropicSkill")({
  head: () => ({ links: [{ rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Source+Sans+3:wght@400;450;500;600;700&display=swap" }] }),
  component: () => <AnthropicDemoLayout><Outlet /></AnthropicDemoLayout>,
});