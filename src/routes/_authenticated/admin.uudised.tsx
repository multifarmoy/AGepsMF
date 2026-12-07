import { createFileRoute } from "@tanstack/react-router";
import { QuickPostPanel, postsOptions } from "@/components/admin/QuickPostPanel";

export const Route = createFileRoute("/_authenticated/admin/uudised")({
  loader: ({ context }) => context.queryClient.ensureQueryData(postsOptions),
  head: () => ({ meta: [{ title: "Uudiste kiirpostitus — Estplast töölaud" }, { name: "description", content: "Staff quick news post." }, { property: "og:title", content: "Kiirpostitus — Estplast" }, { property: "og:description", content: "Staff quick news post." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: () => (
    <section>
      <h1 className="mb-6 font-display text-4xl uppercase">Uudiste kiirpostitus</h1>
      <QuickPostPanel />
    </section>
  ),
});
