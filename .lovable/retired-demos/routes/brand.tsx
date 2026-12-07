import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";

export const Route = createFileRoute("/brand")({
  head: () => ({
    meta: [
      { title: "Brändijuhis (CVI) — Estplast" },
      { name: "description", content: "Estplasti visuaalse identiteedi alus: värvipalett, tüpograafia, komponendid ja kasutusreeglid." },
      { property: "og:title", content: "Brändijuhis (CVI) — Estplast" },
      { property: "og:description", content: "Värvipalett, tüpograafia ja komponendistiilid ühel lehel." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { property: "og:url", content: "https://estplastdemo.lovable.app/brand" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "https://estplastdemo.lovable.app/brand" }],
  }),
  component: BrandPage,
});

const palette = [
  { name: "Brand Green", token: "--brand / --accent", value: "oklch(0.36 0.09 150)", hex: "#1F4D33", cls: "bg-accent text-accent-foreground", note: "Põhivärv: nupud, aktsendid, ribad" },
  { name: "Brand Soft", token: "--brand-soft", value: "oklch(0.88 0.05 150)", hex: "#CBE5D5", cls: "bg-brand-soft text-foreground", note: "Pehme taust, esiletõsted" },
  { name: "Paper", token: "--background / --paper", value: "oklch(0.97 0.005 85)", hex: "#F7F5F0", cls: "bg-background text-foreground", note: "Lehe taust" },
  { name: "Ink", token: "--foreground", value: "oklch(0.16 0.01 150)", hex: "#141A16", cls: "bg-foreground text-background", note: "Põhitekst, pealkirjad" },
  { name: "Muted", token: "--muted", value: "oklch(0.93 0.012 150)", hex: "#E7EBE7", cls: "bg-muted text-foreground", note: "Sektsioonitaustad" },
  { name: "Muted Text", token: "--muted-foreground", value: "oklch(0.38 0.015 150)", hex: "#4F5A53", cls: "bg-muted-foreground text-background", note: "Teisene tekst" },
  { name: "Border", token: "--border", value: "oklch(0.85 0.015 150)", hex: "#CDD5CF", cls: "bg-border text-foreground", note: "Jooned, raamid" },
  { name: "Dark BG", token: ".dark --background", value: "oklch(0.22 0.05 150)", hex: "#16301F", cls: "bg-[oklch(0.22_0.05_150)] text-white", note: "Tume režiim — päikesepaistes loetavus" },
];

const typeScale = [
  { label: "Display / H1", cls: "font-display text-5xl uppercase md:text-7xl", sample: "Soojustus", spec: "Archivo Black · 900 · -0.025em · line-height 0.95" },
  { label: "H2", cls: "font-display text-3xl uppercase md:text-5xl", sample: "Tootevalik", spec: "Archivo Black · 900 · uppercase" },
  { label: "H3", cls: "font-display text-2xl", sample: "EPS 100 Silver", spec: "Archivo Black · 900" },
  { label: "Lede", cls: "text-xl text-foreground/85", sample: "Toodame EPS-soojustusplaate karkassile ja fassaadile.", spec: "Inter · 450 · 1.25rem" },
  { label: "Body", cls: "text-lg", sample: "Iga toode on klassifitseeritud rakenduse ja survetugevuse järgi.", spec: "Inter · 450 · 1.125rem · baas 17–18px" },
  { label: "Eyebrow / Label", cls: "text-xs font-bold uppercase tracking-[0.2em] text-accent", sample: "Kuumad pakkumised", spec: "Inter · 700 · uppercase · 0.2em" },
];

const rules = [
  "Baaskirjasuurus on 17px mobiilis ja 18px lauaarvutis — suurem kui tavaline veeb, sest sihtrühm loeb telefoni ereda päikese käes.",
  "Rohelist kasutatakse täispinnana (nupp, riba, silt), mitte õhukese tekstivärvina heledal taustal.",
  "Pealkirjad on Archivo Black ja versaalides. Leivateksti ei kirjutata kunagi versaalides.",
  "Raamid on 2px ja nurgaraadius 4px — tööstuslik, mitte pehme.",
  "Kriipsuline taust (dashed-bg) on ainult sektsiooni taustaks, mitte sisukaardi peal.",
  "Tume režiim ei ole hall vaid tumeroheline; aktsent muutub heledaks roheliseks, et kontrast püsiks üle 4.5:1.",
];

function Swatch({ c }: { c: (typeof palette)[number] }) {
  return (
    <div className="overflow-hidden rounded-sm border-2 border-border">
      <div className={`flex h-28 items-end p-3 ${c.cls}`}>
        <span className="font-display text-lg">{c.name}</span>
      </div>
      <div className="space-y-1 bg-card p-4 text-sm">
        <div className="font-mono text-xs text-muted-foreground">{c.token}</div>
        <div className="font-mono text-xs">{c.value}</div>
        <div className="font-mono text-xs text-muted-foreground">≈ {c.hex}</div>
        <div className="pt-1 text-sm text-muted-foreground">{c.note}</div>
      </div>
    </div>
  );
}

function BrandPage() {
  return (
    <SiteLayout>
      <section className="relative overflow-hidden border-b-2 border-border">
        <div className="absolute inset-0 dashed-bg opacity-50" />
        <div className="container-editorial relative py-20 md:py-28">
          <div className="fade-up inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-accent">
            <span className="h-1.5 w-8 bg-accent" />
            CVI · Corporate Visual Identity
          </div>
          <h1 className="fade-up-delay-1 mt-6 max-w-3xl font-display text-5xl uppercase leading-[0.95] md:text-7xl">
            Estplasti brändijuhis
          </h1>
          <p className="fade-up-delay-2 mt-8 max-w-2xl text-lg text-foreground/85 md:text-xl">
            Elav stiilileht: värvid, tüpograafia ja komponendid, mida veebileht päriselt kasutab. See leht on
            brändiraamatu esimene osa — muudatus siin muutub kohe kogu saidil.
          </p>
        </div>
      </section>

      <section className="border-b border-border">
        <div className="container-editorial py-16">
          <h2 className="font-display text-3xl uppercase">01 — Värvipalett</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {palette.map((c) => (
              <Swatch key={c.name} c={c} />
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-border">
        <div className="container-editorial py-16">
          <h2 className="font-display text-3xl uppercase">02 — Tüpograafia</h2>
          <p className="mt-3 max-w-2xl text-base text-muted-foreground">
            Kaks kirja: <strong>Archivo Black</strong> pealkirjadele ja <strong>Inter</strong> tekstile.
          </p>
          <div className="mt-8 divide-y divide-border border-y border-border">
            {typeScale.map((t) => (
              <div key={t.label} className="grid gap-4 py-7 md:grid-cols-12">
                <div className="md:col-span-3">
                  <div className="text-xs font-bold uppercase tracking-[0.2em] text-accent">{t.label}</div>
                  <div className="mt-2 font-mono text-xs text-muted-foreground">{t.spec}</div>
                </div>
                <div className="md:col-span-9">
                  <div className={t.cls}>{t.sample}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-border">
        <div className="container-editorial py-16">
          <h2 className="font-display text-3xl uppercase">03 — Komponendid</h2>
          <div className="mt-8 grid gap-10 md:grid-cols-2">
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">Nupud</div>
              <div className="mt-4 flex flex-wrap gap-3">
                <span className="inline-flex items-center rounded-sm bg-accent px-7 py-4 text-base font-bold uppercase tracking-wide text-accent-foreground">
                  Esmane nupp →
                </span>
                <span className="inline-flex items-center rounded-sm border-2 border-foreground px-7 py-4 text-base font-bold uppercase tracking-wide">
                  Teisene nupp
                </span>
              </div>
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">Sildid</div>
              <div className="mt-4 flex flex-wrap gap-3">
                <span className="bg-accent px-2 py-1 text-xs font-bold uppercase tracking-widest text-accent-foreground">Uus</span>
                <span className="border-2 border-border px-2 py-1 text-xs font-bold uppercase tracking-widest">Fassaad</span>
                <span className="bg-foreground px-2 py-1 text-xs font-bold uppercase tracking-widest text-background">Hitt</span>
              </div>
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">Kaart</div>
              <div className="mt-4 rounded-sm border-2 border-border bg-card p-6">
                <div className="font-display text-xl">EPS 100 Silver</div>
                <p className="mt-2 text-base text-muted-foreground">Põrand ja katus · grafiit-tugevdatud</p>
              </div>
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">Kriipsuline taust</div>
              <div className="relative mt-4 h-32 overflow-hidden rounded-sm border-2 border-border">
                <div className="absolute inset-0 dashed-bg-strong" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="container-editorial py-16">
          <h2 className="font-display text-3xl uppercase">04 — Kasutusreeglid</h2>
          <ul className="mt-8 max-w-3xl space-y-4">
            {rules.map((r, i) => (
              <li key={i} className="flex gap-4 border-b border-border/60 pb-4 text-lg">
                <span className="font-display text-accent">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-foreground/85">{r}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </SiteLayout>
  );
}
