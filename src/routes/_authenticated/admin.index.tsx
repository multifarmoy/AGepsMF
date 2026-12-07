import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getAdminOverview } from "@/lib/admin.functions";

const overviewOptions = queryOptions({
  queryKey: ["admin-overview"],
  queryFn: () => getAdminOverview(),
  staleTime: 0,
});

export const Route = createFileRoute("/_authenticated/admin/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(overviewOptions),
  head: () => ({
    meta: [
      { title: "Töölaud — Estplast" },
      { name: "description", content: "Estplast staff dashboard overview." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminHome,
});

type TileProps = { title: string; value: string | number; note?: string; to: string; alert?: boolean };
function Tile({ title, value, note, to, alert }: TileProps) {
  return (
    <Link
      to={to}
      className={`block rounded-sm border-2 p-5 transition-colors hover:border-accent ${
        alert ? "border-accent bg-accent/5" : "border-border bg-card"
      }`}
    >
      <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{title}</p>
      <p className={`mt-2 font-display leading-none ${typeof value === "number" ? "text-5xl" : "text-2xl"}`}>{value}</p>
      {note && <p className="mt-2 text-sm text-muted-foreground">{note}</p>}
    </Link>
  );
}

function AdminHome() {
  const { data: d } = useSuspenseQuery(overviewOptions);
  return (
    <section className="space-y-10">
      <div>
        <h1 className="font-display text-4xl uppercase">Töölaud</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Päringud, uudised, avaleht, tooted, inventuur ja analüütika ühes kohas.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Tile
          title="Uued päringud"
          value={d.newInquiries}
          note="Staatus „New” — vasta täna"
          to="/admin/paringud"
          alert={d.newInquiries > 0}
        />
        <Tile
          title="Kontaktivorm 7 päevaga"
          value={d.contactWeek}
          note={`Kokku ${d.contactAll} sõnumit`}
          to="/admin/paringud"
        />
        <Tile title="Avaldatud uudiseid" value={d.posts} note="Uudiste lehel" to="/admin/uudised" />
        <Tile
          title="Avalehe slaidid"
          value={d.heroSlides ?? "vaikimisi"}
          note={
            d.heroUpdated
              ? `Muudetud ${new Date(d.heroUpdated).toLocaleDateString("et-EE")}`
              : "Kasutusel sisseehitatud slaidid"
          }
          to="/admin/hero"
        />
        <Tile title="Tooted kataloogis" value={d.productsCount} note="Estplast EPS ja Finnfoam XPS" to="/admin/tooted" />
        <Tile title="Inventuuri failid" value={d.inventoryCount} note="PDF, DWG, SVG, MD" to="/admin/inventuur" />
        <Tile title="Meie lehed" value={d.pagesCount} note="Reapõhine sisuredaktor" to="/admin/lehed" />
        <Tile title="Analüütika" value="Plausible →" note="Küpsistevaba külastusstatistika" to="/admin/analytics" />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { to: "/admin/uudised", t: "Uus kiirpostitus", b: "Foto + tekst → ilmub kohe uudiste lehele." },
          { to: "/admin/inventuur", t: "Materjalide inventuur", b: "Joonised, andmelehed ja juhendid — lae üles, muuda, lae alla." },
          { to: "/admin/brand-passport", t: "Brändipass ja kiirjuhend", b: "Värvid, fondid, 5 paigutust ja 1-lk juhend müügimeeskonnale." },
        ].map((c) => (
          <Link key={c.to} to={c.to} className="rounded-sm border-2 border-border p-5 hover:border-accent">
            <h2 className="break-words font-display text-xl uppercase lg:text-2xl">{c.t} →</h2>
            <p className="mt-2 text-muted-foreground">{c.b}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
