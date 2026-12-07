import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Haldusliides (demo) — Estplast" },
      { name: "description", content: "Näidis sellest, kuidas Estplast saab ise hallata uudiseid, bännereid, kontakte ja faile." },
      { property: "og:title", content: "Haldusliides (demo) — Estplast" },
      { property: "og:description", content: "Sisuhalduse ja analüütika näidisvaade." },
      { property: "og:type", content: "website" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminLayout,
});

const tabBase =
  "inline-flex items-center rounded-sm border-2 px-4 py-2 text-sm font-bold uppercase tracking-wide transition-colors";
const tabOn = "border-accent bg-accent text-accent-foreground";
const tabOff = "border-border hover:border-accent hover:text-accent";

function AdminLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <SiteLayout>
      <section className="border-b-2 border-border bg-muted/40">
        <div className="container-editorial py-10">
          <div className="inline-flex items-center gap-2 rounded-sm border-2 border-accent bg-accent/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-accent">
            Demo · andmed on näidislikud
          </div>
          <h1 className="mt-5 font-display text-4xl uppercase md:text-5xl">Haldusliides</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
            Nii näeb välja igapäevane sisuhaldus: uudised, bännerid, kontaktid, tooted ja failid. Eestikeelne,
            ilma tehnilise taustata, ilma lisatasudeta.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/admin" className={`${tabBase} ${pathname === "/admin" ? tabOn : tabOff}`}>
              Sisu
            </Link>
            <Link
              to="/admin/analytics"
              className={`${tabBase} ${pathname === "/admin/analytics" ? tabOn : tabOff}`}
            >
              Analüütika
            </Link>
          </div>
        </div>
      </section>
      <Outlet />
    </SiteLayout>
  );
}
