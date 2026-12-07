import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { queryOptions, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { getAdminAccess } from "@/lib/admin.functions";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

const accessOptions = queryOptions({ queryKey: ["admin-access"], queryFn: () => getAdminAccess(), staleTime: 60_000 });

export const ADMIN_TABS = [
  { to: "/admin", label: "Avaleht", exact: true },
  { to: "/admin/paringud", label: "Päringud" },
  { to: "/admin/uudised", label: "Uudised" },
  { to: "/admin/hero", label: "Avalehe slaidid" },
  { to: "/admin/tooted", label: "Tooted" },
  { to: "/admin/inventuur", label: "Inventuur" },
  { to: "/admin/lehed", label: "Lehed" },
  { to: "/admin/tekstid", label: "Tekstid" },
  { to: "/admin/analytics", label: "Analüütika" },
  { to: "/admin/seaded", label: "Seaded" },
] as const;

export const Route = createFileRoute("/_authenticated/admin")({
  loader: ({ context }) => context.queryClient.ensureQueryData(accessOptions),
  head: () => ({ meta: [{ title: "Töölaud — Estplast" }, { name: "description", content: "Estplast staff dashboard." }, { property: "og:title", content: "Töölaud — Estplast" }, { property: "og:description", content: "Estplast staff dashboard." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: AdminLayout,
});

function AdminLayout() {
  const { data } = useSuspenseQuery(accessOptions);
  const qc = useQueryClient();
  const navigate = useNavigate();
  async function signOut() { await qc.cancelQueries(); qc.clear(); await supabase.auth.signOut(); await navigate({ to: "/auth", replace: true }); }

  if (!data.allowed)
    return (
      <main className="grid min-h-screen place-items-center bg-background p-6 text-foreground">
        <div className="max-w-md text-center">
          <h1 className="font-display text-3xl uppercase">Ligipääs puudub</h1>
          <p className="mt-3 text-lg">Konto {data.email ?? ""} ei ole müügimeeskonna nimekirjas.</p>
          <Button className="mt-6" variant="outline" onClick={signOut}><LogOut /> Logi välja</Button>
        </div>
      </main>
    );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b-2 border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 pt-4 md:px-6">
          <Link to="/" className="flex items-center gap-2">
            <img src="/favicon.png" alt="" width={32} height={32} className="h-8 w-8" />
            <span className="font-display text-xl">ESTPLAST<span className="text-accent">.</span></span>
            <span className="ml-1 font-mono text-xs text-muted-foreground">/ töölaud</span>
          </Link>
          <div className="flex min-w-0 flex-wrap items-center gap-3 text-sm">
            <span className="max-w-full break-all font-mono text-xs text-muted-foreground">{data.email}</span>
            <Button asChild size="sm" variant="outline"><a href="https://estplast.ee">Vaata saiti</a></Button>
            <Button size="sm" variant="ghost" onClick={signOut}><LogOut /> Logi välja</Button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-[1400px] gap-1 overflow-x-auto px-4 md:px-6" aria-label="Töölaua jaotised">
          {ADMIN_TABS.map((t) => (
            <Link
              key={t.to}
              to={t.to}
              activeOptions={{ exact: "exact" in t }}
              className="shrink-0 whitespace-nowrap border-b-2 border-transparent px-3 py-3 text-sm font-semibold text-muted-foreground hover:text-foreground"
              activeProps={{ className: "!border-accent !text-foreground" }}
            >
              {t.label}
            </Link>
          ))}
        </nav>
      </header>
      <div className="mx-auto max-w-[1400px] px-4 py-8 md:px-6">
        <Outlet />
      </div>
    </div>
  );
}
