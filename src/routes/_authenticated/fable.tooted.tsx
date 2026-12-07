import { createFileRoute, Link } from "@tanstack/react-router";
import { applications, iconUrl, products, type AppId } from "./-fable/data";
import { ProductCard } from "./-fable/ProductCard";

type Search = { app?: AppId };

export const Route = createFileRoute("/_authenticated/fable/tooted")({
  validateSearch: (s: Record<string, unknown>): Search => {
    const ids = applications.map((a) => a.id) as string[];
    return typeof s.app === "string" && ids.includes(s.app) ? { app: s.app as AppId } : {};
  },
  head: () => ({
    meta: [
      { title: "Tooted — Estplast Fable demo" },
      { name: "description", content: "Rakenduspõhine tootevalik: fassaad, katus, põrand, vundament, karkass." },
      { property: "og:title", content: "Tooted — Estplast Fable demo" },
      { property: "og:description", content: "Vali hoone osa ja näe sobivaid EPS-plaate koos spetsifikatsiooniga." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: FableProducts,
});

function FableProducts() {
  const { app } = Route.useSearch();
  const list = app ? products.filter((p) => p.category === app) : products;
  const current = applications.find((a) => a.id === app);
  return (
    <div className="mx-auto max-w-[1240px] px-5 py-14 md:px-10">
      <nav aria-label="Leivapuru" className="text-sm text-muted-foreground">
        <Link to="/fable">Avaleht</Link> / <span>Tooted</span>{current && <> / <span>{current.name}</span></>}
      </nav>
      <h1 className="mt-4 font-display text-[clamp(2.25rem,4.5vw,3.75rem)] leading-tight">
        {current ? `Soojustus: ${current.name.toLowerCase()}` : "Kõik tooted"}
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
        Alusta hoone osast — me näitame sobivad plaadid. Tehnilised väärtused täidetakse kinnitatud tootekaartidelt.
      </p>

      <div role="tablist" aria-label="Rakendus" className="mt-8 flex flex-wrap gap-2">
        <Tab active={!app} to={undefined} label="Kõik" />
        {applications.map((a) => (
          <Tab key={a.id} active={app === a.id} to={a.id} label={a.name} icon={a.icon} />
        ))}
      </div>
      <p className="mt-4 text-sm text-muted-foreground" aria-live="polite">{list.length} toodet</p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p) => <ProductCard key={p.slug} p={p} />)}
      </div>
    </div>
  );
}

function Tab({ active, to, label, icon }: { active: boolean; to?: AppId; label: string; icon?: string }) {
  return (
    <Link
      to="/fable/tooted"
      search={to ? { app: to } : {}}
      role="tab"
      aria-selected={active}
      className={`inline-flex min-h-11 items-center gap-2 rounded-md border px-4 text-sm font-semibold ${
        active ? "border-accent bg-accent text-accent-foreground" : "border-border bg-card hover:border-accent"
      }`}
    >
      {icon && <img src={iconUrl(icon, active ? "%23ffffff" : "%23124D2C")} alt="" width={18} height={18} />}
      {label}
      {active && <span className="sr-only">(valitud)</span>}
    </Link>
  );
}
