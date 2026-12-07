import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/")({
  component: AdminContent,
});

const collections = [
  { name: "Uudised ja artiklid", count: 3, note: "Pealkiri, pilt, sisu, kuupäev · EE / RU", updated: "12.01.2026" },
  { name: "Hot-pakkumised (bänner)", count: 1, note: "Bänneri tekst, kehtivus, link", updated: "08.01.2026" },
  { name: "Tooted", count: 6, note: "Nimi, kategooria, kirjeldus, tehniline PDF", updated: "20.12.2025" },
  { name: "Failid ja sertifikaadid", count: 24, note: "PDF, DWG, pildid · lohista-ja-lase üleslaadimine", updated: "20.12.2025" },
  { name: "Kontaktid ja müügimehed", count: 9, note: "Nimi, roll, telefon, e-post, piirkond", updated: "03.11.2025" },
  { name: "Edasimüüjad", count: 14, note: "Ettevõte, piirkond, kontakt", updated: "03.11.2025" },
];

const recent = [
  { who: "Marketing", what: "Muutis uudist „Uus EPS 100 Silver tootesari“", when: "täna 09:14" },
  { who: "Marketing", what: "Laadis üles faili „EPD_2026.pdf“", when: "eile 16:02" },
  { who: "Müük", what: "Uuendas kontakti „Warmotech termoprofiilide müük“", when: "10.01 11:47" },
  { who: "Marketing", what: "Avaldas bänneri „Talvepakkumine −15%“", when: "08.01 10:20" },
];

function AdminContent() {
  return (
    <>
      <section className="border-b border-border">
        <div className="container-editorial py-14">
          <h2 className="font-display text-2xl uppercase">Sisukogud</h2>
          <div className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {collections.map((c) => (
              <div key={c.name} className="rounded-sm border-2 border-border bg-card p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="font-display text-lg leading-tight">{c.name}</div>
                  <span className="shrink-0 bg-accent px-2 py-1 text-xs font-bold text-accent-foreground">
                    {c.count}
                  </span>
                </div>
                <p className="mt-3 text-base text-muted-foreground">{c.note}</p>
                <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                  <span className="text-xs font-bold uppercase tracking-[0.15em] text-muted-foreground">
                    Muudetud {c.updated}
                  </span>
                  <span className="text-sm font-bold uppercase text-accent">Muuda →</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-muted/30">
        <div className="container-editorial py-14">
          <h2 className="font-display text-2xl uppercase">Viimased muudatused</h2>
          <div className="mt-6 divide-y divide-border border-y border-border">
            {recent.map((r, i) => (
              <div key={i} className="flex flex-wrap items-baseline justify-between gap-2 py-4">
                <div className="text-lg">
                  <span className="font-bold">{r.who}</span> · {r.what}
                </div>
                <div className="font-mono text-sm text-muted-foreground">{r.when}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="container-editorial py-14">
          <h2 className="font-display text-2xl uppercase">Ligipääs ja rollid</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {[
              { r: "Administraator", d: "Kõik õigused, kasutajate haldus, seadistused" },
              { r: "Toimetaja", d: "Uudised, bännerid, tooted, failid — avaldamisõigusega" },
              { r: "Vaataja", d: "Näeb sisu ja analüütikat, ei saa muuta" },
            ].map((x) => (
              <div key={x.r} className="rounded-sm border-2 border-border p-6">
                <div className="font-display text-lg">{x.r}</div>
                <p className="mt-2 text-base text-muted-foreground">{x.d}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 max-w-3xl text-base text-muted-foreground">
            Ligipääs käib isikliku kasutajanime ja parooliga, kaheastmelise kinnitusega. Iga muudatus jääb ajalukku
            ja on tagasi pööratav.
          </p>
        </div>
      </section>
    </>
  );
}
