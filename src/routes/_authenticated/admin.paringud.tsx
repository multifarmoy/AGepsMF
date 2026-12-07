import { createFileRoute } from "@tanstack/react-router";
import { LeadsPanel, leadsOptions } from "@/components/admin/LeadsPanel";

export const Route = createFileRoute("/_authenticated/admin/paringud")({
  loader: ({ context }) => context.queryClient.ensureQueryData(leadsOptions),
  head: () => ({ meta: [{ title: "Päringud — Estplast töölaud" }, { name: "description", content: "Private Estplast enquiries." }, { property: "og:title", content: "Päringud — Estplast" }, { property: "og:description", content: "Private enquiries." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: () => (
    <section>
      <h1 className="mb-6 font-display text-4xl uppercase">Päringud</h1>
      <LeadsPanel />
    </section>
  ),
});
