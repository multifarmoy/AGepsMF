import { createFileRoute } from "@tanstack/react-router";
import { currentStaffUser, pb } from "@/lib/pb";

export const Route = createFileRoute("/_authenticated/admin/seaded")({
  head: () => ({
    meta: [
      { title: "Seaded — Estplast töölaud" },
      { name: "description", content: "Staff dashboard & hosting settings." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const user = currentStaffUser();

  return (
    <section className="max-w-3xl space-y-8">
      <div>
        <h1 className="font-display text-4xl uppercase">Seaded</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Töölaua ligipääs, isehostitud taustateenused ja varundamine Zone.ee serveris.
        </p>
      </div>

      <div className="space-y-3 rounded-sm border-2 border-border bg-card p-5">
        <h2 className="font-display text-2xl uppercase">Ligipääs ja töötajate kontod</h2>
        <p className="text-muted-foreground">
          Sisse logitud konto: <strong className="font-mono text-foreground">{user?.email ?? "–"}</strong> (roll:{" "}
          <span className="font-mono uppercase text-accent">{user?.role ?? "–"}</span>).
        </p>
        <p className="text-sm text-muted-foreground">
          Töölauale pääsevad ainult administraatori poolt lisatud e-posti ja parooliga kontod rolliga{" "}
          <code className="font-mono">sales</code>. Avalik registreerimine on välja lülitatud. Uue müügiesindaja
          lisamiseks või parooli lähtestamiseks kasuta serveris käsku{" "}
          <code className="font-mono">node scripts/seed-pocketbase.mjs --create-staff nimi@estplast.ee &quot;Parool&quot;</code>.
        </p>
      </div>

      <div className="space-y-3 rounded-sm border-2 border-border bg-card p-5">
        <h2 className="font-display text-2xl uppercase">Taustasüsteem (PocketBase + Plausible)</h2>
        <dl className="divide-y divide-border text-sm">
          <div className="grid gap-1 py-2.5 sm:grid-cols-3">
            <dt className="font-semibold text-muted-foreground">Andmebaas ja failid</dt>
            <dd className="font-mono sm:col-span-2">PocketBase (SQLite) · {pb.baseURL}</dd>
          </div>
          <div className="grid gap-1 py-2.5 sm:grid-cols-3">
            <dt className="font-semibold text-muted-foreground">Analüütika</dt>
            <dd className="sm:col-span-2">Isehostitud Plausible CE (küpsistevaba, Zone.ee VPS)</dd>
          </div>
          <div className="grid gap-1 py-2.5 sm:grid-cols-3">
            <dt className="font-semibold text-muted-foreground">Päringute e-posti teavitused</dt>
            <dd className="sm:col-span-2">Seadistatud serveri SMTP ja muutujaga <code className="font-mono">NOTIFY_SALES_EMAIL</code>.</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
