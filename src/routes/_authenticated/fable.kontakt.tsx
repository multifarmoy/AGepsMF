import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/_authenticated/fable/kontakt")({
  validateSearch: (s: Record<string, unknown>): { toode?: string } =>
    typeof s.toode === "string" ? { toode: s.toode } : {},
  head: () => ({
    meta: [
      { title: "Kontakt — Estplast Fable demo" },
      { name: "description", content: "Kaks selget teed: tean, mida vajan, või aidake valida." },
      { property: "og:title", content: "Kontakt — Estplast Fable demo" },
      { property: "og:description", content: "Lühike päringuvorm, mis säilitab valitud toote." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: FableContact,
});

function FableContact() {
  const { toode } = Route.useSearch();
  const [mode, setMode] = useState<"know" | "help">(toode ? "know" : "help");
  const [sent, setSent] = useState(false);
  return (
    <div className="mx-auto grid max-w-[1240px] gap-12 px-5 py-14 md:px-10 lg:grid-cols-[1.4fr_1fr]">
      <div>
        <h1 className="font-display text-[clamp(2.25rem,4.5vw,3.75rem)] leading-tight">Küsi pakkumist või nõu</h1>
        <div className="mt-8 grid grid-cols-2 gap-3">
          {([["know", "Tean, mida vajan"], ["help", "Aidake valida"]] as const).map(([k, l]) => (
            <button key={k} onClick={() => setMode(k)} aria-pressed={mode === k} className={`min-h-14 rounded-md border-2 px-4 font-semibold ${mode === k ? "border-accent bg-accent text-accent-foreground" : "border-border bg-card"}`}>
              {l}
            </button>
          ))}
        </div>
        {sent ? (
          <div role="status" className="mt-8 rounded-md bg-muted p-6">
            <div className="text-xl font-bold">Aitäh! (demo)</div>
            <p className="mt-1 text-muted-foreground">Päringut tegelikult ei saadetud — see on demovorm.</p>
          </div>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="mt-8 grid gap-4">
            {mode === "know" && (
              <>
                <Field label="Toode" defaultValue={toode} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Kogus (m³ või m²) — valikuline" />
                  <Field label="Tarnekoht — valikuline" />
                </div>
              </>
            )}
            {mode === "help" && <Field label="Mida ehitate või soojustate?" textarea />}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nimi" required />
              <Field label="Telefon või e-post" required />
            </div>
            <button className="min-h-12 rounded-md bg-accent px-6 font-semibold text-accent-foreground">Saada päring</button>
            <p className="text-sm text-muted-foreground">Demo: sõnumeid ei saadeta. Vastame tööpäeviti.</p>
          </form>
        )}
      </div>
      <aside className="space-y-4">
        <h2 className="text-xl font-bold">Otse ühendust</h2>
        {[
          ["Müük", "Ferenc Traksler", "+372 510 0494", "ferenc@estplast.ee"],
          ["Warmotech", "Kert Prants", "+372 520 0681", "kert@estplast.ee"],
          ["Müük — Läti", "Artis Gaujers", "+371 2917 1699", "artis.gaujers@finnfoam.lv"],
        ].map(([r, n, p, m]) => (
          <div key={n} className="rounded-md border border-border bg-card p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-accent">{r}</div>
            <div className="mt-1 text-lg font-bold">{n}</div>
            <a href={`tel:${p.replace(/\s/g, "")}`} className="mt-2 block text-lg font-semibold">{p}</a>
            <a href={`mailto:${m}`} className="block text-muted-foreground underline">{m}</a>
          </div>
        ))}
        <p className="text-sm text-muted-foreground">Tiigi 1, 74117 Maardu</p>
      </aside>
    </div>
  );
}

function Field({ label, textarea, required, defaultValue }: { label: string; textarea?: boolean; required?: boolean; defaultValue?: string }) {
  const cls = "mt-1 w-full rounded-md border border-border bg-card px-4 py-3";
  return (
    <label className="block text-sm font-semibold">
      {label}
      {textarea ? <textarea rows={4} required={required} className={cls} /> : <input required={required} defaultValue={defaultValue} className={`${cls} min-h-12`} />}
    </label>
  );
}
