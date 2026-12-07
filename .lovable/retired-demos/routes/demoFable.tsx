import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/demoFable")({
  component: FableLayout,
});

const nav = [
  { to: "/demoFable/lahendused", label: "Lahendused" },
  { to: "/demoFable/tooted", label: "Tooted" },
  { to: "/demoFable/dokumendid", label: "Dokumendid ja juhendid" },
  { to: "/demoFable/kontakt", label: "Kontakt" },
] as const;

function FableLayout() {
  const [open, setOpen] = useState(false);
  return (
    <div className="fable min-h-screen font-sans">
      <a href="#fable-main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-card focus:px-4 focus:py-2">
        Liigu sisu juurde
      </a>
      <div className="bg-accent px-4 py-2 text-center text-sm text-accent-foreground">
        Fable'i disainisuund "Precision + Warmth" — võrdlusdemo.{" "}
        <Link to="/" className="font-semibold underline underline-offset-4">Ava praegune versioon →</Link>
      </div>
      <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-6 px-5 md:px-10">
          <Link to="/demoFable" className="font-display text-xl tracking-tight text-accent">ESTPLAST</Link>
          <nav className="hidden items-center gap-7 lg:flex">
            {nav.map((n) => (
              <Link key={n.to} to={n.to} className="text-[15px] font-medium text-foreground/80 hover:text-accent" activeProps={{ className: "text-accent underline underline-offset-8" }}>
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <Link to="/demoFable/kontakt" className="hidden min-h-11 items-center rounded-md bg-accent px-5 text-sm font-semibold text-accent-foreground sm:inline-flex">
              Küsi pakkumist
            </Link>
            <button onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label="Menüü" className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border lg:hidden">
              {open ? "✕" : "☰"}
            </button>
          </div>
        </div>
        {open && (
          <div className="border-t border-border bg-card lg:hidden">
            <ul className="mx-auto max-w-[1240px] px-5 py-3">
              {nav.map((n) => (
                <li key={n.to}>
                  <Link to={n.to} onClick={() => setOpen(false)} className="flex min-h-12 items-center border-b border-border text-lg font-medium">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mx-auto max-w-[1240px] px-5 pb-5 text-sm text-muted-foreground">
              Keel: Eesti · English · Русский
            </div>
          </div>
        )}
      </header>
      <main id="fable-main">
        <Outlet />
      </main>
      <footer className="mt-24 border-t border-border bg-card">
        <div className="mx-auto grid max-w-[1240px] gap-10 px-5 py-14 md:grid-cols-4 md:px-10">
          <div>
            <div className="font-display text-lg text-accent">ESTPLAST</div>
            <p className="mt-3 text-sm text-muted-foreground">Estplast Tootmine OÜ<br />Tiigi 1, 74117 Maardu</p>
          </div>
          <FooterCol title="Tooted" links={[["/demoFable/tooted", "Kõik tooted"], ["/demoFable/lahendused", "Lahendused"]]} />
          <FooterCol title="Dokumendid" links={[["/demoFable/dokumendid", "Juhendid ja DoP"], ["/demoFable/dokumendid", "Keskkonnadeklaratsioon (EPD)"]]} />
          <FooterCol title="Kontakt" links={[["/demoFable/kontakt", "Müügimeeskond"], ["/resellers", "Edasimüüjad"]]} />
        </div>
      </footer>
    </div>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <div className="text-sm font-semibold">{title}</div>
      <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
        {links.map(([to, l]) => (
          <li key={l}><a href={to} className="hover:text-accent">{l}</a></li>
        ))}
      </ul>
    </div>
  );
}
