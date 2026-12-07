import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { listCmsPagesAdmin } from "@/lib/cms.functions";
import { CMS_LANGS } from "@/lib/cms";

const listQuery = queryOptions({ queryKey: ["cms-admin", "list"], queryFn: () => listCmsPagesAdmin(), staleTime: 0 });

export const Route = createFileRoute("/_authenticated/admin/lehed")({
  head: () => ({ meta: [{ title: "Lehed — Estplast töölaud" }, { name: "description", content: "Overview of public Estplast pages and where their content is managed." }, { property: "og:title", content: "Lehed — Estplast" }, { property: "og:description", content: "Public pages overview." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex, nofollow" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(listQuery),
  component: PagesAdmin,
});

type Row = { path: string; title: string; edit: { label: string; to?: string }; group: string };
const PAGES: Row[] = [
  { group: "Avaleht", path: "/", title: "Avaleht", edit: { label: "Slaidid → Avalehe slaidid", to: "/admin/hero" } },
  { group: "Tooted", path: "/products", title: "EPS-tooted ja paksusefilter", edit: { label: "Andmed → Tooted", to: "/admin/tooted" } },
  { group: "Tooted", path: "/tooted/finnfoam", title: "Finnfoam XPS", edit: { label: "Andmed → Tooted", to: "/admin/tooted" } },
  { group: "Tooted", path: "/warmotech", title: "Warmotech termoprofiilid", edit: { label: "Arendaja kaudu" } },
  { group: "Tooted", path: "/tooted/warmotech-akendele", title: "Warmotech akendele", edit: { label: "Arendaja kaudu" } },
  { group: "Tooted", path: "/sooja-maja-pakett", title: "Sooja maja pakett", edit: { label: "Arendaja kaudu" } },
  { group: "Ettevõttest", path: "/factory", title: "Tehas — lugu, ajalugu, visioon", edit: { label: "Arendaja kaudu (faktid vajavad kinnitust)" } },
  { group: "Ettevõttest", path: "/sellers", title: "Kontakt ja meeskond", edit: { label: "Arendaja kaudu" } },
  { group: "Ettevõttest", path: "/resellers", title: "Kust osta", edit: { label: "Arendaja kaudu" } },
  { group: "Ettevõttest", path: "/kontakt", title: "Päringuvorm", edit: { label: "Sõnumid → Päringud", to: "/admin/paringud" } },
  { group: "Sisu", path: "/uudised", title: "Uudised (LinkedIn + kiirpostitused)", edit: { label: "Uus postitus → Uudised", to: "/admin/uudised" } },
  { group: "Sisu", path: "/kasulikku", title: "Kasulikku — juhendid ja joonised", edit: { label: "Failid → Inventuur", to: "/admin/inventuur" } },
  { group: "Sisu", path: "/documentation", title: "Dokumentatsioon", edit: { label: "Failid → Inventuur", to: "/admin/inventuur" } },
  { group: "Sisu", path: "/kkk", title: "KKK", edit: { label: "Arendaja kaudu" } },
  { group: "Sisu", path: "/brand", title: "Brändiraamat (CVI)", edit: { label: "Arendaja kaudu" } },
  { group: "Sisu", path: "/privaatsuspoliitika", title: "Privaatsuspoliitika", edit: { label: "Arendaja kaudu" } },
];

function PagesAdmin() {
  const groups = [...new Set(PAGES.map((p) => p.group))];
  const { data: own } = useSuspenseQuery(listQuery);
  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl uppercase">Lehed</h1>
          <p className="mt-2 max-w-3xl text-lg text-muted-foreground">Loo, muuda ja kustuta oma lehti — muudatus on saidil kohe pärast salvestamist. All on saidi põhilehed ja koht, kust nende sisu muudetakse.</p>
        </div>
        <Button asChild><Link to="/admin/lehed/$id" params={{ id: "uus" }}>+ Uus leht</Link></Button>
      </div>
      <div>
        <h2 className="mb-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">Meie lehed ({own.length})</h2>
        {own.length === 0 ? (
          <p className="rounded-sm border-2 border-dashed border-border px-4 py-6 text-center text-muted-foreground">Veel pole ühtegi lehte. Vajuta „+ Uus leht”, näiteks hinnakirja, kampaania või töökuulutuse jaoks.</p>
        ) : (
          <ul className="divide-y divide-border rounded-sm border-2 border-border">
            {own.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <Link to="/admin/lehed/$id" params={{ id: p.id }} className="font-bold underline">{p.title}</Link>
                  <span className="ml-2 font-mono text-sm text-muted-foreground">/{p.slug}</span>
                  <div className="mt-1 flex flex-wrap gap-1.5 text-xs font-bold uppercase tracking-wider">
                    <span className={`rounded-sm px-1.5 py-0.5 ${p.published ? "bg-accent text-accent-foreground" : "border border-border text-muted-foreground"}`}>{p.published ? "Avalik" : "Mustand"}</span>
                    {p.showInFooter && <span className="rounded-sm border border-border px-1.5 py-0.5 text-muted-foreground">Jaluses</span>}
                    {CMS_LANGS.map((l) => <span key={l} className={p.langs.includes(l) ? "text-foreground" : "text-muted-foreground/40 line-through"}>{l}</span>)}
                  </div>
                </div>
                <div className="flex gap-3 text-sm font-semibold">
                  {p.published && <a href={`/${p.slug}`} target="_blank" rel="noreferrer" className="underline">Vaata ↗</a>}
                  <Link to="/admin/lehed/$id" params={{ id: p.id }} className="text-accent underline">Muuda</Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      <h2 className="font-display text-2xl uppercase">Saidi põhilehed</h2>
      {groups.map((g) => (
        <div key={g}>
          <h2 className="mb-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">{g}</h2>
          <ul className="divide-y divide-border rounded-sm border-2 border-border">
            {PAGES.filter((p) => p.group === g).map((p) => (
              <li key={p.path} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0"><a href={p.path} target="_blank" rel="noreferrer" className="font-bold underline">{p.title}</a><span className="ml-2 font-mono text-sm text-muted-foreground">{p.path}</span></div>
                {p.edit.to ? <Link to={p.edit.to} className="text-sm font-semibold text-accent underline">{p.edit.label}</Link> : <span className="text-sm text-muted-foreground">{p.edit.label}</span>}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
