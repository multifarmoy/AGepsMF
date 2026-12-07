import { createFileRoute } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin/analytics")({
  head: () => ({
    meta: [
      { title: "Analüütika — Estplast töölaud" },
      { name: "description", content: "Cookie-free self-hosted Plausible site analytics." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AnalyticsPage,
});

function AnalyticsPage() {
  const embedUrl = (
    (import.meta.env.VITE_PLAUSIBLE_EMBED_URL as string | undefined) || ""
  ).trim();
  const plausibleHome = embedUrl ? embedUrl.split("/share/")[0] : "https://stats.estplast.ee";

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl uppercase">Analüütika</h1>
          <p className="mt-2 max-w-2xl text-lg text-muted-foreground">
            Isehostitud <strong>Plausible Analytics</strong> (Zone.ee VPS): täielikult küpsistevaba ja GDPR-sõbralik
            külastusstatistika ilma küpsisebänneriteta.
          </p>
        </div>
        {plausibleHome && (
          <Button asChild variant="outline">
            <a href={plausibleHome} target="_blank" rel="noopener noreferrer">
              Ava Plausible <ExternalLink className="h-4 w-4" aria-hidden />
            </a>
          </Button>
        )}
      </div>

      {embedUrl ? (
        <div className="overflow-hidden rounded-sm border-2 border-border bg-card">
          <iframe
            title="Estplast.ee — Plausible Analytics"
            src={embedUrl}
            loading="lazy"
            className="h-[1450px] w-full border-0 bg-transparent"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      ) : (
        <div className="space-y-4 rounded-sm border-2 border-dashed border-border bg-card p-6">
          <h2 className="font-display text-2xl uppercase">Plausible jagamislink on seadistamata</h2>
          <p className="max-w-2xl text-base text-muted-foreground">
            Reaalajas graafikute kuvamiseks siin vaates loo Plausible&apos;is jagamislink ja lisa see ehitusmuutujaks{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm">VITE_PLAUSIBLE_EMBED_URL</code>.
          </p>
          <ol className="list-decimal space-y-1.5 pl-5 text-sm text-muted-foreground">
            <li>Ava <strong>{plausibleHome}</strong> → vali sait <strong>estplast.ee</strong>.</li>
            <li>Mine <strong>Site Settings → Visibility → Shared Links</strong> → loo uus jagamislink (paroolita, ainult vaatamiseks).</li>
            <li>
              Lisa saadud link faili <code className="font-mono">.env</code> kujul{" "}
              <code className="font-mono">VITE_PLAUSIBLE_EMBED_URL=https://stats.estplast.ee/share/estplast.ee?auth=...&amp;embed=true&amp;theme=system</code>{" "}
              ja käivita <code className="font-mono">npm run build</code>.
            </li>
          </ol>
        </div>
      )}
    </section>
  );
}
