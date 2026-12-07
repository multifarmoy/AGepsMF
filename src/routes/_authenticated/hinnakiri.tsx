import { createFileRoute, Link } from "@tanstack/react-router";
import { ConfirmAction } from "@/components/admin/ConfirmAction";
import { queryOptions, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { deletePrice, listPrices, savePrice } from "@/lib/prices.functions";
import { Button } from "@/components/ui/button";

const pricesOptions = queryOptions({ queryKey: ["price-list"], queryFn: () => listPrices(), staleTime: 0 });
export const Route = createFileRoute("/_authenticated/hinnakiri")({
  loader: ({ context }) => context.queryClient.ensureQueryData(pricesOptions),
  head: () => ({ meta: [{ title: "Hinnakiri — Estplast müük" }, { name: "description", content: "Sisemine Estplast, Finnfoam ja Warmotech hinnakiri." }, { property: "og:title", content: "Hinnakiri — Estplast" }, { property: "og:description", content: "Ainult müügitiimile." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: PriceListPage,
});

const BRANDS = ["Estplast", "Finnfoam", "Warmotech"] as const;
const UNITS = ["m3", "m2", "tk", "pakk", "jm"] as const;
const empty = { brand: "Estplast" as (typeof BRANDS)[number], product: "", thickness: "", unit: "m3" as (typeof UNITS)[number], price: "", note: "" };
const field = "mt-1 h-12 w-full rounded-sm border border-border bg-background px-3";

function PriceListPage() {
  const { data } = useSuspenseQuery(pricesOptions);
  const qc = useQueryClient();
  const save = useServerFn(savePrice); const remove = useServerFn(deletePrice);
  const [form, setForm] = useState(empty); const [editId, setEditId] = useState<string | undefined>();
  const [search, setSearch] = useState(""); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  const rows = data.prices.filter((p) => `${p.brand} ${p.product} ${p.note ?? ""}`.toLowerCase().includes(search.toLowerCase()));
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      await save({ data: { id: editId, brand: form.brand, product: form.product, thickness_mm: form.thickness ? Number(form.thickness) : null, unit: form.unit, price_eur: Number(form.price.replace(",", ".")), note: form.note || null } });
      setForm(empty); setEditId(undefined); await qc.invalidateQueries({ queryKey: ["price-list"] });
    } catch { setError("Hinda ei salvestatud. Kontrolli välju."); } finally { setBusy(false); }
  }
  return <main className="min-h-screen bg-background text-foreground">
    <header className="border-b-2 border-border"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6"><div><Link to="/" className="text-sm font-bold text-accent">ESTPLAST</Link><h1 className="mt-2 font-display text-3xl uppercase">Hinnakiri</h1></div><Link to="/sales" className="font-bold underline">Päringud →</Link></div></header>
    <div className="mx-auto max-w-6xl px-4 py-8">{!data.allowed ? <div role="alert"><h2 className="text-xl font-bold">Vajalik müügitiimi õigus</h2><p className="mt-3">Sellel kontol pole hinnakirja vaatamise õigust.</p></div> : <>
      <form onSubmit={submit} className="grid gap-3 rounded-sm border-2 border-border p-4 sm:grid-cols-2 lg:grid-cols-6">
        <label className="text-sm font-semibold">Bränd<select className={field} value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value as typeof form.brand })}>{BRANDS.map((b) => <option key={b}>{b}</option>)}</select></label>
        <label className="text-sm font-semibold lg:col-span-2">Toode<input required maxLength={200} className={field} value={form.product} onChange={(e) => setForm({ ...form, product: e.target.value })} /></label>
        <label className="text-sm font-semibold">Paksus mm<input inputMode="numeric" className={field} value={form.thickness} onChange={(e) => setForm({ ...form, thickness: e.target.value.replace(/\D/g, "") })} /></label>
        <label className="text-sm font-semibold">Ühik<select className={field} value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value as typeof form.unit })}>{UNITS.map((u) => <option key={u}>{u}</option>)}</select></label>
        <label className="text-sm font-semibold">Hind € (km-ta)<input required inputMode="decimal" className={field} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></label>
        <label className="text-sm font-semibold sm:col-span-2 lg:col-span-4">Märkus<input maxLength={500} className={field} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></label>
        <div className="flex items-end gap-2 sm:col-span-2"><Button className="h-12 flex-1" disabled={busy}>{editId ? "Salvesta muudatus" : "Lisa hind"}</Button>{editId && <Button type="button" variant="outline" className="h-12" onClick={() => { setEditId(undefined); setForm(empty); }}>Tühista</Button>}</div>
      </form>
      {error && <p role="alert" className="mt-4 font-bold">{error}</p>}
      <label className="mt-6 block text-sm font-semibold">Otsi<input className={field} value={search} onChange={(e) => setSearch(e.target.value)} /></label>
      {!rows.length && <p className="border-y border-border py-12 text-lg">Hindu pole veel lisatud.</p>}
      <div className="mt-4 space-y-3">{rows.map((p) => <article key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-sm border-2 border-border p-4">
        <div className="min-w-0"><p className="text-sm font-bold uppercase text-accent">{p.brand}</p><h2 className="break-words text-xl font-bold">{p.product}{p.thickness_mm ? ` · ${p.thickness_mm} mm` : ""}</h2>{p.note && <p className="mt-1 break-words">{p.note}</p>}<p className="mt-1 text-xs text-muted-foreground">Uuendatud {new Date(p.updated_at).toLocaleDateString("et-EE")}</p></div>
        <div className="flex items-center gap-3"><p className="text-2xl font-bold">{Number(p.price_eur).toFixed(2)} €/{p.unit}</p>
          <Button variant="outline" onClick={() => { setEditId(p.id); setForm({ brand: p.brand as typeof form.brand, product: p.product, thickness: p.thickness_mm ? String(p.thickness_mm) : "", unit: p.unit as typeof form.unit, price: String(p.price_eur), note: p.note ?? "" }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Muuda</Button>
          <ConfirmAction trigger={<Button variant="outline">Kustuta</Button>} title="Kustutada see hind?" description="Hind eemaldatakse hinnakirjast jäädavalt." onConfirm={async () => { try { await remove({ data: { id: p.id } }); await qc.invalidateQueries({ queryKey: ["price-list"] }); } catch { setError("Kustutamine ebaõnnestus."); } }} /></div>
      </article>)}</div>
    </>}</div>
  </main>;
}
