import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/demoFable/dokumendid")({
  head: () => ({
    meta: [
      { title: "Dokumendid ja juhendid — Estplast Fable demo" },
      { name: "description", content: "Tootega seotud dokumendiriiul: DoP, EPD, paigaldusjuhendid ja joonised." },
      { property: "og:title", content: "Dokumendid — Estplast Fable demo" },
      { property: "og:description", content: "Leia õige PDF toote, tüübi ja keele järgi." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: FableDocs,
});

const docs = [
  { title: "Keskkonnadeklaratsioon (EPD)", type: "EPD", product: "Kõik EPS-tooted", lang: "ET/EN", href: "https://estplast.ee/est/keskkonnadeklaratsioon/", available: true },
  { title: "Toimivusdeklaratsioon EPS 60", type: "DoP", product: "EPS 60", lang: "ET", href: "", available: false },
  { title: "Toimivusdeklaratsioon EPS 100", type: "DoP", product: "EPS 100", lang: "ET", href: "", available: false },
  { title: "Perimeeterplaatide paigaldusjuhend", type: "Juhend", product: "EPS Perimeeter", lang: "ET", href: "https://estplast.ee/est/juhendmaterjalid/", available: true },
  { title: "Krohvitava fassaadi sõlmed", type: "Joonis", product: "EPS 60 Fassaad", lang: "ET", href: "https://estplast.ee/est/juhendmaterjalid/", available: true },
  { title: "Mis on EPS?", type: "Juhend", product: "Üldine", lang: "ET", href: "https://estplast.ee/est/mis-on-eps/", available: true },
];
const types = ["Kõik", "DoP", "EPD", "Juhend", "Joonis"];

function FableDocs() {
  const [q, setQ] = useState("");
  const [type, setType] = useState("Kõik");
  const list = docs.filter(
    (d) => (type === "Kõik" || d.type === type) && (d.title + d.product).toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <div className="mx-auto max-w-[1240px] px-5 py-14 md:px-10">
      <h1 className="font-display text-[clamp(2.25rem,4.5vw,3.75rem)] leading-tight">Dokumendid ja juhendid</h1>
      <div className="mt-8 flex flex-wrap gap-3">
        <label className="flex-1">
          <span className="sr-only">Otsi</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Otsi toote või dokumendi järgi…" className="min-h-12 w-full rounded-md border border-border bg-card px-4" />
        </label>
        <div className="flex flex-wrap gap-2">
          {types.map((t) => (
            <button key={t} onClick={() => setType(t)} aria-pressed={type === t} className={`min-h-12 rounded-md border px-4 text-sm font-semibold ${type === t ? "border-accent bg-accent text-accent-foreground" : "border-border bg-card"}`}>
              {t}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-4 text-sm text-muted-foreground" aria-live="polite">{list.length} dokumenti</p>
      <ul className="mt-4 divide-y divide-border rounded-md border border-border bg-card">
        {list.map((d) => (
          <li key={d.title} className="flex flex-wrap items-center gap-4 p-5">
            <span className="rounded bg-muted px-2 py-1 text-xs font-bold">{d.type}</span>
            <div className="flex-1">
              <div className="font-semibold">{d.title}</div>
              <div className="text-sm text-muted-foreground">{d.product} · {d.lang} · PDF</div>
            </div>
            {d.available ? (
              <a href={d.href} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-md border-2 border-accent px-4 text-sm font-semibold text-accent">Ava ↗</a>
            ) : (
              <span className="text-sm text-muted-foreground">Fail lisamisel</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
