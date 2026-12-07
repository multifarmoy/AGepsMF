import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { applications, products, type AppId } from "./-fable/data";

export const Route = createFileRoute("/_authenticated/fable/lahendused")({
  head: () => ({
    meta: [
      { title: "Lahendused — Estplast Fable demo" },
      { name: "description", content: "Interaktiivne hoone lõige: vali tsoon ja näe sobivat EPS-lahendust." },
      { property: "og:title", content: "Lahendused — Estplast Fable demo" },
      { property: "og:description", content: "Kus milline EPS-soojustus hoones töötab." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: FableSolutions,
});

// Simple architectural cutaway zones (SVG coords on a 600x420 canvas)
const zones: { id: AppId; d: string }[] = [
  { id: "katus", d: "M60 170 L300 40 L540 170 L510 170 L300 70 L90 170 Z" },
  { id: "fassaad", d: "M90 175 L120 175 L120 330 L90 330 Z M480 175 L510 175 L510 330 L480 330 Z" },
  { id: "karkass", d: "M130 175 L470 175 L470 190 L130 190 Z M290 190 L310 190 L310 320 L290 320 Z" },
  { id: "porand", d: "M120 320 L480 320 L480 340 L120 340 Z" },
  { id: "vundament", d: "M80 340 L520 340 L520 395 L80 395 Z" },
];

function FableSolutions() {
  const [sel, setSel] = useState<AppId>("fassaad");
  const app = applications.find((a) => a.id === sel)!;
  const items = products.filter((p) => p.category === sel);
  return (
    <div className="mx-auto max-w-[1240px] px-5 py-14 md:px-10">
      <h1 className="font-display text-[clamp(2.25rem,4.5vw,3.75rem)] leading-tight">Kus soojustada?</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">Vali hoone osa joonisel või nimekirjast.</p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <svg viewBox="0 0 600 420" className="hidden w-full rounded-md border border-border bg-card md:block" role="group" aria-label="Hoone lõige">
          <rect x="0" y="395" width="600" height="25" fill="var(--muted)" />
          {zones.map((z) => (
            <path
              key={z.id}
              d={z.d}
              tabIndex={0}
              role="button"
              aria-label={applications.find((a) => a.id === z.id)!.name}
              aria-pressed={sel === z.id}
              onClick={() => setSel(z.id)}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setSel(z.id)}
              fill={sel === z.id ? "var(--accent)" : "var(--muted)"}
              stroke="var(--accent)"
              strokeWidth="1.5"
              className="cursor-pointer outline-none transition-colors focus-visible:stroke-[4]"
            />
          ))}
        </svg>

        <div>
          <ul className="flex flex-col gap-2">
            {applications.map((a) => (
              <li key={a.id}>
                <button
                  onClick={() => setSel(a.id)}
                  aria-pressed={sel === a.id}
                  className={`flex min-h-12 w-full items-center justify-between rounded-md border px-4 text-left font-semibold ${
                    sel === a.id ? "border-accent bg-accent text-accent-foreground" : "border-border bg-card"
                  }`}
                >
                  {a.name} <span aria-hidden>{sel === a.id ? "●" : "○"}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-6 rounded-md bg-muted p-6">
            <h2 className="text-2xl font-bold">{app.name}</h2>
            <p className="mt-1 text-muted-foreground">{app.desc}</p>
            <ul className="mt-4 space-y-1 text-sm">
              {items.map((p) => <li key={p.slug}>• {p.name} — {p.use}</li>)}
            </ul>
            <Link to="/fable/tooted" search={{ app: sel }} className="mt-5 inline-flex min-h-11 items-center rounded-md bg-accent px-5 font-semibold text-accent-foreground">
              Vaata {items.length} toodet →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
