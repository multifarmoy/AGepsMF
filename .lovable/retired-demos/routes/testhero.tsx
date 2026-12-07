import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { EpsHouseCanvas } from "@/components/EpsHouseCanvas";

export const Route = createFileRoute("/testhero")({
  head: () => ({
    meta: [
      { title: "Test hero — Estplast EPS house animation" },
      { name: "description", content: "Experimental Estplast hero: EPS panels build a house layer by layer, drawn live in the browser." },
      { property: "og:title", content: "Estplast — building warmth, layer by layer" },
      { property: "og:description", content: "Animated EPS panel house hero, no video, instant loading." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TestHero,
});

function TestHero() {
  return (
    <SiteLayout>
      <section className="relative min-h-[80vh] overflow-hidden border-b-2 border-border">
        <div className="absolute inset-0">
          <EpsHouseCanvas />
        </div>
        <div className="container-editorial relative pt-20 pb-24 md:pt-28">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-background/80 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-accent">
              <span className="h-2 w-2 rounded-full bg-accent" />
              EPS · Maardu
            </div>
            <h1 className="mt-7 font-display text-5xl uppercase leading-[0.95] md:text-7xl">
              Ehitame sooja tuleviku — kiht-kihilt
            </h1>
            <p className="mt-6 max-w-md bg-background/70 text-lg text-foreground/85">
              EPS-soojustusplaadid karkassile, fassaadile, katusele, põrandale ja vundamendile.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/products" className="inline-flex rounded-sm bg-accent px-7 py-4 font-bold uppercase tracking-wide text-accent-foreground hover:opacity-90">
                Tooted →
              </Link>
              <Link to="/sellers" className="inline-flex rounded-sm border-2 border-foreground bg-background/70 px-7 py-4 font-bold uppercase tracking-wide hover:bg-foreground hover:text-background">
                Kontakt
              </Link>
            </div>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
