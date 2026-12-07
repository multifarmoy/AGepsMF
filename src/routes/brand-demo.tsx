import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { useT } from "@/lib/i18n";
import { HeroSlideshow, loadHero } from "@/components/HeroSlideshow";
import { WarmotechLogo } from "@/components/WarmotechLogo";
const finnfoamLogo = { url: "/assets/finnfoam-logo.png" } as const;
export const Route = createFileRoute("/brand-demo")({
  head: () => ({
    meta: [
      { title: "Brändi nähtavuse demo — Estplast" },
      { name: "description", content: "Sisemine võrdlus: neli võimalust Estplasti brändi paremaks äratundmiseks pealehel." },
      { property: "og:title", content: "Brändi nähtavuse demo — Estplast" },
      { property: "og:description", content: "Neli pealehe hero-variandi võrdlust." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  loader: ({ context }) => loadHero(context.queryClient),
  component: BrandDemo,
});

const variants = [
  { id: 1, label: "1 · ESTPLAST pealkirjas", note: "Brändinimi on hero pealkirja esimene ja suurim rida." },
  { id: 2, label: "2 · Esiletõstetud brändiriba", note: "Estplasti kaart on suur ja domineeriv, partnerid väiksemad." },
  { id: 3, label: "3 · Logo-lukk + tehase märk", note: "Tugev ESTPLAST TOOTMINE · MAARDU lukk ja tehase märk pealkirja kohal." },
  { id: 4, label: "4 · Kõik koos", note: "Variandid 1–3 kombineeritult." },
];

function BrandDemo() {
  const hero = Route.useLoaderData();
  const { t } = useT();
  const [v, setV] = useState(1);
  const h1 = v === 1 || v === 4;
  const strip = v === 2 || v === 4;
  const lockup = v === 3 || v === 4;

  return (
    <SiteLayout>
      <div className="landing">
        {/* Switcher */}
        <div className="sticky top-0 z-30 border-b-2 border-border bg-background/95 backdrop-blur">
          <div className="container-editorial flex flex-wrap items-center gap-2 py-3">
            <span className="mr-2 text-sm font-bold uppercase tracking-widest text-muted-foreground">Demo</span>
            {variants.map((x) => (
              <button
                key={x.id}
                onClick={() => setV(x.id)}
                className={`rounded-sm border-2 px-4 py-2 text-sm font-bold uppercase tracking-wide ${
                  v === x.id ? "border-accent bg-accent text-accent-foreground" : "border-border hover:border-accent"
                }`}
              >
                {x.label}
              </button>
            ))}
            <span className="w-full text-sm text-muted-foreground">{variants[v - 1].note} Päris pealeht on muutmata.</span>
          </div>
        </div>

        {lockup && (
          <div className="border-b-2 border-border bg-accent text-accent-foreground">
            <div className="container-editorial flex items-center gap-4 py-4">
              <img src="/favicon.png" alt="" className="h-14 w-14 rounded-sm bg-background p-1" />
              <div className="leading-none">
                <div className="font-display text-4xl uppercase tracking-wide md:text-5xl">Estplast</div>
                <div className="mt-1 text-sm font-bold uppercase tracking-[0.3em] opacity-90">Tootmine · Maardu · alates 1991</div>
              </div>
            </div>
          </div>
        )}

        <section className="relative overflow-hidden border-b-2 border-border">
          <div className="absolute inset-0 dashed-bg opacity-75" />
          <div className="hero-pad container-editorial relative grid gap-12 pt-16 pb-10 md:grid-cols-12 md:pt-24 md:pb-10 desktop:gap-6 desktop:pt-12 desktop:pb-5">
            <div className="hero-copy min-w-0 md:col-span-7">
              {lockup ? (
                <div className="inline-flex items-center gap-3 rounded-sm border-2 border-accent bg-background px-4 py-2 text-base font-bold uppercase tracking-[0.18em] text-accent">
                  <img src="/favicon.png" alt="" className="h-7 w-7" />
                  Eesti EPS-tehas Maardus
                </div>
              ) : (
                <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-sm font-bold uppercase tracking-[0.18em] text-accent md:text-xs">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-accent" />
                  {t.hero.eyebrow}
                </div>
              )}
              <h1 className="hero-title mt-7 font-display uppercase leading-[0.95] desktop:mt-4">
                {h1 && <span className="mb-3 block text-[1.35em] leading-none text-accent sm:text-[1.6em]">Estplast</span>}
                {t.hero.titleLines.map((line) => (
                  <span key={line} className="block">{line}</span>
                ))}
                <span className="hero-verbs mt-4 block">{t.hero.verbLines.join(" · ")}</span>
              </h1>
              <p className="mt-8 max-w-xl text-xl leading-relaxed desktop:mt-4">{t.hero.lede}</p>
              <div className="mt-10 flex flex-wrap gap-3 desktop:mt-5">
                <Link to="/products" className="inline-flex items-center rounded-sm bg-accent px-7 py-4 text-base font-bold uppercase tracking-wide text-accent-foreground">
                  {t.hero.ctaPrimary} →
                </Link>
                <Link to="/sellers" className="inline-flex items-center rounded-sm border-2 border-foreground px-7 py-4 text-base font-bold uppercase tracking-wide">
                  {t.hero.ctaSecondary}
                </Link>
              </div>
            </div>
            <div className="min-w-0 md:col-span-5">
              <HeroSlideshow initial={hero} aspect="aspect-[4/5] desktop:aspect-[16/10]" alt="Estplast tooted ja lahendused" />
            </div>
          </div>

          {strip ? (
            <div className="container-editorial relative grid gap-4 pb-8 lg:grid-cols-4">
              <Link to="/products" className="flex items-center gap-5 rounded-sm border-2 border-accent bg-accent p-5 text-accent-foreground lg:col-span-2">
                <img src="/favicon.png" alt="Estplast" className="h-20 w-20 rounded-sm bg-background p-1" />
                <span>
                  <span className="block font-display text-4xl uppercase leading-none">Estplast EPS</span>
                  <span className="mt-1 block text-sm font-bold uppercase tracking-widest opacity-90">Oma tootmine Maardus</span>
                </span>
              </Link>
              <Link to="/warmotech" className="flex items-center gap-3 rounded-sm border-2 border-border bg-background p-3">
                <span className="flex h-12 w-24 items-center justify-center rounded-sm bg-accent p-2"><WarmotechLogo className="h-auto w-full text-accent-foreground" /></span>
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Partner · Warmotech</span>
              </Link>
              <Link to="/tooted/finnfoam" className="flex items-center gap-3 rounded-sm border-2 border-border bg-background p-3">
                <span className="flex h-12 w-24 items-center justify-center rounded-sm bg-accent p-2"><img src={finnfoamLogo.url} alt="Finnfoam" className="max-h-9 object-contain" /></span>
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Partner · Finnfoam XPS</span>
              </Link>
            </div>
          ) : (
            <div className="container-editorial relative grid gap-4 pb-8 lg:grid-cols-3">
              {t.brandStrip.map((b) => (
                <div key={b.name} className="rounded-sm border-2 border-border bg-background p-3">
                  <span className="block font-display text-xl uppercase">{b.name}</span>
                  <span className="block text-xs font-bold uppercase tracking-widest text-muted-foreground">{b.desc}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </SiteLayout>
  );
}
