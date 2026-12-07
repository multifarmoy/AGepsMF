import { createFileRoute, Link } from "@tanstack/react-router";
import heroImg from "@/assets/hero-building.jpg";
import { applications, iconUrl, products } from "./-fable/data";
import { ProductCard } from "./-fable/ProductCard";

export const Route = createFileRoute("/demoFable/")({
  head: () => ({
    meta: [
      { title: "Estplast — Fable demo: avaleht" },
      { name: "description", content: "Fable'i 'Precision + Warmth' disainisuuna võrdlusdemo Estplasti avalehele." },
      { property: "og:title", content: "Estplast — Fable demo" },
      { property: "og:description", content: "Rakenduspõhine EPS-soojustuse avaleht: vali hoone osa, leia toode." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FableHome,
});

function FableHome() {
  const featured = ["eps-60-silver-fassaad", "eps-100", "eps-120-perimeeter-pluss"]
    .map((s) => products.find((p) => p.slug === s))
    .filter(Boolean) as typeof products;
  return (
    <>
      <section className="mx-auto grid max-w-[1240px] items-center gap-10 px-5 py-14 md:grid-cols-2 md:px-10 md:py-20">
        <div>
          <h1 className="font-display text-[clamp(2.5rem,5.5vw,4.75rem)] leading-[1.02] tracking-tight">
            Soojustus igale hoone osale.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground">
            EPS-soojustus Maardust. Aitame leida sobiva lahenduse fassaadile, katusele, põrandale ja vundamendile.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/demoFable/lahendused" className="inline-flex min-h-12 items-center rounded-md bg-accent px-6 font-semibold text-accent-foreground">Leia sobiv lahendus</Link>
            <Link to="/demoFable/kontakt" className="inline-flex min-h-12 items-center rounded-md border-2 border-accent px-6 font-semibold text-accent">Küsi nõu</Link>
          </div>
        </div>
        <figure>
          <img src={heroImg} alt="Soojustatud hoone ehitusjärgus" className="aspect-[4/3] w-full rounded-md object-cover" />
          <figcaption className="mt-2 text-sm text-muted-foreground">Estplasti EPS-plaadid eramu fassaadil. (Näidisfoto)</figcaption>
        </figure>
      </section>

      <section className="border-y border-border bg-card">
        <ul className="mx-auto flex max-w-[1240px] flex-wrap justify-between gap-4 px-5 py-5 text-sm font-medium md:px-10">
          <li>✓ Kohalik tootmine Maardus</li>
          <li>✓ Dokumenteeritud kvaliteet (DoP, EPD)</li>
          <li>✓ Otsemüük tehasest</li>
        </ul>
      </section>

      <section className="mx-auto max-w-[1240px] px-5 py-16 md:px-10">
        <h2 className="text-[clamp(1.75rem,3vw,2.75rem)] font-bold tracking-tight">Mida soojustate?</h2>
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-5">
          {applications.map((a) => (
            <Link key={a.id} to="/demoFable/tooted" search={{ app: a.id }} className="group rounded-md border border-border bg-card p-5 transition hover:border-accent">
              <img src={iconUrl(a.icon)} alt="" width={32} height={32} />
              <div className="mt-4 text-lg font-semibold">{a.name}</div>
              <p className="mt-1 text-sm text-muted-foreground">{a.desc}</p>
              <div className="mt-3 text-sm font-semibold text-accent">Vaata tooteid →</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-5 md:px-10">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-[clamp(1.75rem,3vw,2.75rem)] font-bold tracking-tight">Valitud tooted</h2>
          <Link to="/demoFable/tooted" className="font-semibold text-accent">Kõik tooted →</Link>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {featured.map((p) => <ProductCard key={p.slug} p={p} />)}
        </div>
      </section>

      <section className="mx-auto mt-16 grid max-w-[1240px] gap-5 px-5 md:grid-cols-2 md:px-10">
        <a href="https://www.warmotech.com/" target="_blank" rel="noreferrer" className="rounded-md border border-border bg-card p-8 hover:border-accent">
          <div className="text-sm font-semibold uppercase tracking-wider text-accent">Partner</div>
          <div className="mt-2 text-2xl font-bold">Warmotech</div>
          <p className="mt-2 text-muted-foreground">Akende ja uste termoprofiilid. Eraldi tootesari, mitte EPS.</p>
        </a>
        <a href="https://finnfoam.ee/" target="_blank" rel="noreferrer" className="rounded-md border border-border bg-card p-8 hover:border-accent">
          <div className="text-sm font-semibold uppercase tracking-wider text-accent">Kontsern</div>
          <div className="mt-2 text-2xl font-bold">Finnfoam</div>
          <p className="mt-2 text-muted-foreground">XPS-soojustus ja Põhjamaade lahendused Finnfoam Groupilt.</p>
        </a>
      </section>

      <AdviserBlock />
    </>
  );
}

function AdviserBlock() {
  return (
    <section className="mx-auto mt-16 max-w-[1240px] px-5 md:px-10">
      <div className="grid items-center gap-6 rounded-md bg-muted p-8 md:grid-cols-[auto_1fr_auto] md:p-10">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-accent font-display text-2xl text-accent-foreground">FT</div>
        <div>
          <div className="text-sm text-muted-foreground">Vajad abi valikul?</div>
          <div className="text-2xl font-bold">Ferenc Traksler, müük</div>
          <p className="mt-1 text-muted-foreground">Vastame tööpäeviti tavaliselt sama päeva jooksul. (Kinnitamata)</p>
        </div>
        <div className="flex flex-col gap-2">
          <a href="tel:+3725100494" className="inline-flex min-h-12 items-center justify-center rounded-md bg-accent px-6 font-semibold text-accent-foreground">+372 510 0494</a>
          <a href="mailto:ferenc@estplast.ee" className="inline-flex min-h-12 items-center justify-center rounded-md border-2 border-accent px-6 font-semibold text-accent">ferenc@estplast.ee</a>
        </div>
      </div>
    </section>
  );
}
