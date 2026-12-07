import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { getAdminOverview } from "@/lib/admin.functions";
import { facebookStatusOptions } from "@/components/admin/QuickPostPanel";

const overviewOptions = queryOptions({ queryKey: ["admin-overview"], queryFn: () => getAdminOverview(), staleTime: 0 });

export const Route = createFileRoute("/_authenticated/admin/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(overviewOptions),
  head: () => ({ meta: [{ title: "Töölaud — Estplast" }, { name: "description", content: "Estplast staff dashboard overview." }, { property: "og:title", content: "Töölaud — Estplast" }, { property: "og:description", content: "Staff overview." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: AdminHome,
});

type TileProps = { title: string; value: string | number; note?: string; to: string; alert?: boolean };
function Tile({ title, value, note, to, alert }: TileProps) {
  return (
    <Link to={to} className={`block rounded-sm border-2 p-5 transition-colors hover:border-accent ${alert ? "border-accent bg-accent/5" : "border-border bg-card"}`}>
      <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{title}</p>
      <p className={`mt-2 font-display leading-none ${typeof value === "number" ? "text-5xl" : "text-2xl"}`}>{value}</p>
      {note && <p className="mt-2 text-sm text-muted-foreground">{note}</p>}
    </Link>
  );
}

function AdminHome() {
  const { data: d } = useSuspenseQuery(overviewOptions);
  const fb = useQuery(facebookStatusOptions);
  return (
    <section className="space-y-10">
      <div>
        <h1 className="font-display text-4xl uppercase">Töölaud</h1>
        <p className="mt-2 text-lg text-muted-foreground">Päringud, uudised, avaleht, tooted ja statistika ühes kohas.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Tile title="Uued hinnapäringud" value={d.newLeads} note="Staatus „New” — vasta täna" to="/admin/paringud" alert={d.newLeads > 0} />
        <Tile title="Päringuid 7 päevaga" value={d.leadsWeek} note="Kalkulaatori hinnapäringud" to="/admin/paringud" />
        <Tile title="Kontaktivorm 7 päevaga" value={d.contactWeek} note={`Kokku ${d.contactAll} sõnumit`} to="/admin/paringud" />
        <Tile title="Avaldatud kiirpostitusi" value={d.posts} note="Uudiste lehel" to="/admin/uudised" />
        <Tile title="Lehevaatamisi 7 päevaga" value={d.viewsWeek} note="Anonüümne, ilma küpsisteta" to="/admin/analytics" />
        <Tile title="Allalaadimisi 7 päevaga" value={d.downloadsWeek} note="PDF, DWG, SVG, MD" to="/admin/analytics" />
        <Tile title="Avalehe slaidid" value={d.heroSlides ?? "vaikimisi"} note={d.heroUpdated ? `Muudetud ${new Date(d.heroUpdated).toLocaleDateString("et-EE")}` : "Kasutusel sisseehitatud slaidid"} to="/admin/hero" />
        <Tile title="Sotsiaalmeedia" value={`${d.linkedin ? "LI ✓" : "LI –"} · ${fb.data?.configured ? "FB ✓" : "FB –"}`} note="LinkedIn ja Facebooki jagamine" to="/admin/seaded" alert={!fb.data?.configured} />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { to: "/admin/uudised", t: "Uus kiirpostitus", b: "Foto + tekst → uudis, soovi korral LinkedIn ja Facebook." },
          { to: "/admin/inventuur", t: "Materjalide inventuur", b: "Joonised, andmelehed ja juhendid — lisa, muuda, lae alla." },
          { to: "/admin/tooted", t: "Tootespetsifikatsioonid", b: "EPS ja Finnfoam XPS andmed koos allikatega." },
        ].map((c) => (
          <Link key={c.to} to={c.to} className="rounded-sm border-2 border-border p-5 hover:border-accent">
            <h2 className="font-display text-xl uppercase break-words lg:text-2xl">{c.t} →</h2>
            <p className="mt-2 text-muted-foreground">{c.b}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
