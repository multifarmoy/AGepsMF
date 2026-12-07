import { createFileRoute } from "@tanstack/react-router";
import { ContactCard } from "@/components/ContactCard";
import { cardHead, teamCards } from "@/content/team-cards";

// Personal landing page (approved mobile mockup) — short link for QR codes, e-mail signatures and messages.
export const Route = createFileRoute("/kert")({
  head: () => cardHead(teamCards.kert),
  component: () => <ContactCard card={teamCards.kert} />,
});
