import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/analytics")({
  component: AnalyticsContent,
});

const kpis = [
  { label: "Külastajaid (30 p)", value: "3 412", delta: "+18%" },
  { label: "Lehevaatamisi", value: "9 780", delta: "+22%" },
  { label: "Keskmine aeg lehel", value: "2 min 14 s", delta: "+9%" },
  { label: "Kontaktivõtte klikke", value: "148", delta: "+31%" },
];

const pages = [
  { p: "/", v: 2410, t: "1 min 52 s" },
  { p: "/products", v: 1980, t: "2 min 41 s" },
  { p: "/sellers", v: 1265, t: "3 min 06 s" },
  { p: "/kasulikku", v: 890, t: "2 min 58 s" },
  { p: "/uudised", v: 612, t: "1 min 40 s" },
  { p: "/edasimuujad", v: 430, t: "1 min 22 s" },
];

const sources = [
  { s: "Google (orgaaniline)", v: 1620 },
  { s: "Otse", v: 940 },
  { s: "Facebook", v: 385 },
  { s: "warmotech.com", v: 240 },
  { s: "Muu", v: 227 },
];

const geo = [
  { c: "Eesti", v: 2540 },
  { c: "Soome", v: 430 },
  { c: "Läti", v: 258 },
  { c: "Venemaa", v: 121 },
  { c: "Muu", v: 63 },
];

const daily = [42, 58, 71, 65, 88, 94, 76, 61, 83, 110, 128, 97, 84, 119, 141, 132, 108, 96, 127, 150, 163, 138, 112, 149, 171, 158, 134, 166, 182, 175];

function Bar({ label, value, max }: { label: string; value: number; max: number }) {
  return (
    <div className="py-3">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-base">{label}</span>
        <span className="font-mono text-sm text-muted-foreground">{value.toLocaleString("et-EE")}</span>
      </div>
      <div className="mt-2 h-2 w-full bg-muted">
        <div className="h-2 bg-accent" style={{ width: `${(value / max) * 100}%` }} />
      </div>
    </div>
  );
}

function AnalyticsContent() {
  const maxDaily = Math.max(...daily);
  const maxSource = Math.max(...sources.map((s) => s.v));
  const maxGeo = Math.max(...geo.map((g) => g.v));

  return (
    <>
      <section className="border-b border-border">
        <div className="container-editorial py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-2xl uppercase">Ülevaade · viimased 30 päeva</h2>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
              Küpsisevaba analüütika · GDPR
            </span>
          </div>

          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {kpis.map((k) => (
              <div key={k.label} className="rounded-sm border-2 border-border bg-card p-6">
                <div className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">{k.label}</div>
                <div className="mt-3 font-display text-3xl">{k.value}</div>
                <div className="mt-2 text-sm font-bold text-accent">{k.delta}</div>
              </div>
            ))}
          </div>

          <div className="mt-10 rounded-sm border-2 border-border p-6">
            <div className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
              Külastajad päevas
            </div>
            <div className="mt-5 flex h-40 items-end gap-1">
              {daily.map((d, i) => (
                <div key={i} className="flex-1 bg-accent/80" style={{ height: `${(d / maxDaily) * 100}%` }} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-muted/30">
        <div className="container-editorial grid gap-12 py-14 md:grid-cols-3">
          <div>
            <h3 className="font-display text-xl uppercase">Populaarsemad lehed</h3>
            <div className="mt-4 divide-y divide-border border-y border-border">
              {pages.map((p) => (
                <div key={p.p} className="flex items-baseline justify-between gap-3 py-3">
                  <span className="font-mono text-sm">{p.p}</span>
                  <span className="text-right text-sm text-muted-foreground">
                    {p.v.toLocaleString("et-EE")} · {p.t}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h3 className="font-display text-xl uppercase">Kust tullakse</h3>
            <div className="mt-2 divide-y divide-border">
              {sources.map((s) => (
                <Bar key={s.s} label={s.s} value={s.v} max={maxSource} />
              ))}
            </div>
          </div>
          <div>
            <h3 className="font-display text-xl uppercase">Riigid</h3>
            <div className="mt-2 divide-y divide-border">
              {geo.map((g) => (
                <Bar key={g.c} label={g.c} value={g.v} max={maxGeo} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="container-editorial py-14">
          <h2 className="font-display text-2xl uppercase">Eesmärgid ja kampaaniad</h2>
          <div className="mt-6 divide-y divide-border border-y border-border">
            {[
              { g: "Klikk telefoninumbril", v: "86", r: "2,5%" },
              { g: "Klikk e-posti aadressil", v: "62", r: "1,8%" },
              { g: "Bänner „Talvepakkumine“ → kontaktid", v: "37", r: "1,1%" },
              { g: "Tehnilise PDF-i allalaadimine", v: "214", r: "6,3%" },
            ].map((x) => (
              <div key={x.g} className="flex flex-wrap items-baseline justify-between gap-3 py-4">
                <span className="text-lg">{x.g}</span>
                <span className="font-mono text-sm text-muted-foreground">
                  {x.v} · {x.r}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-8 max-w-3xl text-base text-muted-foreground">
            Analüütika on iseseisev ja kuutasuta, andmed jäävad Euroopasse. Küpsiseid ei kasutata, seega ei ole vaja
            nõusolekuakent.
          </p>
        </div>
      </section>
    </>
  );
}
