import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { getAnalytics } from "@/lib/analytics.functions";
import { Button } from "@/components/ui/button";

const analyticsOptions = (days: number) => queryOptions({ queryKey: ["analytics", days], queryFn: () => getAnalytics({ data: { days } }), staleTime: 60_000 });

export const Route = createFileRoute("/_authenticated/admin/analytics")({
  loader: ({ context }) => context.queryClient.ensureQueryData(analyticsOptions(30)),
  head: () => ({ meta: [{ title: "Analüütika — Estplast töölaud" }, { name: "description", content: "Privacy-first Estplast site statistics." }, { property: "og:title", content: "Analüütika — Estplast" }, { property: "og:description", content: "Site statistics." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: AnalyticsPage,
});

function Bars({ data, label }: { data: { key: string; value: number }[]; label: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div>
      <div className="flex h-40 items-end gap-[2px]" role="img" aria-label={label}>
        {data.map((d) => <div key={d.key} title={`${d.key}: ${d.value}`} className="min-w-[3px] flex-1 rounded-t-sm bg-accent" style={{ height: `${(d.value / max) * 100}%`, opacity: d.value ? 1 : 0.15 }} />)}
      </div>
      <div className="mt-1 flex justify-between font-mono text-xs text-muted-foreground"><span>{data[0]?.key}</span><span>{data[data.length - 1]?.key}</span></div>
    </div>
  );
}

function TopList({ title, rows, empty }: { title: string; rows: { key: string; count: number }[]; empty: string }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <div className="rounded-sm border-2 border-border p-4">
      <h2 className="mb-3 font-display text-xl uppercase">{title}</h2>
      {!rows.length ? <p className="text-muted-foreground">{empty}</p> : (
        <ol className="space-y-1.5">{rows.map((r) => (
          <li key={r.key} className="relative overflow-hidden rounded-sm px-2 py-1 text-sm">
            <span className="absolute inset-y-0 left-0 bg-accent/15" style={{ width: `${(r.count / max) * 100}%` }} />
            <span className="relative flex justify-between gap-3"><span className="min-w-0 truncate font-mono">{r.key}</span><span className="font-bold">{r.count}</span></span>
          </li>
        ))}</ol>
      )}
    </div>
  );
}

function AnalyticsPage() {
  const [days, setDays] = useState(30);
  const { data, isFetching, isError } = useQuery({ ...analyticsOptions(days), placeholderData: (p) => p });
  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl uppercase">Analüütika</h1>
          <p className="mt-2 max-w-2xl text-lg text-muted-foreground">Anonüümne loendur: ilma küpsiste, IP-aadresside ja isikutuvastuseta. „Ära jälgi” sättega külastajaid ei loeta. Peamine mõõdik: hinnapäringud nädalas.</p>
        </div>
        <div className="flex gap-2">{[7, 30, 90].map((d) => <Button key={d} variant={d === days ? "default" : "outline"} onClick={() => setDays(d)}>{d} päeva</Button>)}</div>
      </div>
      {isError && <p role="alert" className="font-bold">Statistikat ei saanud laadida.</p>}
      {data && (
        <div className={`space-y-8 ${isFetching ? "opacity-60" : ""}`}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[["Hinnapäringud", data.totals.quotes], ["Lehevaatamised", data.totals.views], ["Allalaadimised", data.totals.downloads], ["Väljuvad klikid", data.totals.outbound]].map(([k, v]) => (
              <div key={k} className="rounded-sm border-2 border-border bg-card p-5"><p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{k} · {days} p</p><p className="mt-2 font-display text-5xl leading-none">{v}</p></div>
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-sm border-2 border-border p-4"><h2 className="mb-3 font-display text-xl uppercase">Hinnapäringud nädalas (12 näd)</h2><Bars label="Hinnapäringud nädalas" data={data.weeklyQuotes.map((w) => ({ key: w.week, value: w.count }))} /></div>
            <div className="rounded-sm border-2 border-border p-4"><h2 className="mb-3 font-display text-xl uppercase">Lehevaatamised päevas</h2><Bars label="Lehevaatamised päevas" data={data.daily.map((d) => ({ key: d.day, value: d.views }))} /></div>
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <TopList title="Populaarsed lehed" rows={data.topPages} empty="Vaatamisi pole veel." />
            <TopList title="Allalaaditud failid" rows={data.topDownloads} empty="Allalaadimisi pole veel." />
            <TopList title="Kust tuldi" rows={data.topReferrers} empty="Kõik tulid otse või otsingust ilma viitajata." />
            <TopList title="Väljuvad lingid" rows={data.topOutbound} empty="Väljuvaid klikke pole veel." />
          </div>
        </div>
      )}
    </section>
  );
}
