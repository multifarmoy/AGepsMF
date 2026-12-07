import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { PageHero } from "@/components/PageHero";
import { LayoutMockup } from "@/calculator/LayoutMockup";
import { useCalculatorHost } from "@/components/CalculatorHost";

// Layout mock-up for comparison with /kalkulaator/hoone; not linked from menus and not indexed.
export const Route = createFileRoute("/kalkulaator_/hoone-v2")({
  head: () => ({ meta: [{ title: "Kalkulaatori paigutus v2 (mockup) — Estplast" }, { name: "description", content: "Hoone kalkulaatori alternatiivne paigutus võrdlemiseks." }, { property: "og:title", content: "Kalkulaatori paigutus v2 (mockup)" }, { property: "og:description", content: "Alternatiivne paigutus võrdlemiseks." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: MockupPage,
});

function MockupPage() {
  const host = useCalculatorHost();
  return <SiteLayout>
    <PageHero variant="plain" size="compact" eyebrow="Mockup · v2" title="Hoone kalkulaator — teine paigutus"
      lede="Rühmitatud väljad, selged sildid ja ühikud, kõrval „Enne vs pärast” tulemus."
      actions={<Link to="/kalkulaator/hoone" className="font-bold underline">← Praegune paigutus</Link>} />
    <section><div className="container-editorial py-8"><LayoutMockup calculator={host.calculator} /></div></section>
  </SiteLayout>;
}
