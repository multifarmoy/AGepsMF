import { createFileRoute } from "@tanstack/react-router";
import { ConfirmAction } from "@/components/admin/ConfirmAction";
import { useEffect, useMemo, useState } from "react";
import { SEED_INVENTORY, inventoryToHtml, inventoryToMarkdown, type InventoryItem, type InventoryStatus } from "@/content/inventory";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin/inventuur")({
  head: () => ({ meta: [{ title: "Materjalide inventuur — Estplast" }, { name: "description", content: "Living list of Estplast drawings, data sheets and guides with download links." }, { property: "og:title", content: "Materjalide inventuur — Estplast" }, { property: "og:description", content: "Drawings, data sheets and guides in one list." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: InventoryPage,
});

const KEY = "estplast-inventory-v1";
const STATUSES: InventoryStatus[] = ["kontrollimisel", "kinnitatud", "uus", "puudu"];
const field = "w-full rounded-sm border-2 border-border bg-background px-2 py-1.5";
const empty: InventoryItem = { id: "", group: "Sõlmjoonised", code: "", title: "", links: [], note: "", status: "uus" };

function download(name: string, text: string, type: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name; a.click(); URL.revokeObjectURL(a.href);
}

function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>(SEED_INVENTORY);
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<InventoryItem | null>(null);
  const [linksText, setLinksText] = useState("");

  useEffect(() => { const s = localStorage.getItem(KEY); if (s) try { setItems(JSON.parse(s)); } catch { /* keep seed */ } }, []);
  const persist = (next: InventoryItem[]) => { setItems(next); localStorage.setItem(KEY, JSON.stringify(next)); };

  const groups = useMemo(() => [...new Set(items.map((i) => i.group))], [items]);
  const shown = items.filter((i) => !q || `${i.code} ${i.title} ${i.note}`.toLowerCase().includes(q.toLowerCase()));

  function open(item: InventoryItem) { setEdit(item); setLinksText(item.links.map((l) => `${l.label} | ${l.url}`).join("\n")); }
  function saveEdit() {
    if (!edit || !edit.title.trim()) return;
    const links = linksText.split("\n").map((l) => l.split("|").map((s) => s.trim())).filter(([a, b]) => a && b).map(([label, url]) => ({ label, url }));
    const it = { ...edit, links, id: edit.id || `${edit.group}-${edit.code}-${Date.now().toString(36)}` };
    persist(items.some((i) => i.id === it.id) ? items.map((i) => (i.id === it.id ? it : i)) : [...items, it]);
    setEdit(null);
  }
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const [packing, setPacking] = useState(false);
  async function packHtml() {
    setPacking(true);
    const packed: Record<string, string> = {};
    const urls = [...new Set(items.flatMap((i) => i.links.map((l) => l.url)).filter((u) => u.startsWith("/") && u.endsWith(".svg")))];
    await Promise.all(urls.map(async (u) => {
      try {
        const r = await fetch(u);
        if (!r.ok) return;
        const b = new Uint8Array(await r.arrayBuffer());
        let bin = ""; for (const c of b) bin += String.fromCharCode(c);
        packed[u] = `data:image/svg+xml;base64,${btoa(bin)}`;
      } catch { /* keep online link */ }
    }));
    download("estplast-materjalide-inventuur.html", inventoryToHtml(items, origin, packed), "text/html");
    setPacking(false);
  }

  return (
    <section>
      <h1 className="font-display text-4xl uppercase">Materjalide inventuur</h1>
      <p className="mt-2 max-w-2xl text-lg">Kõik sõlmjoonised, andmelehed, juhendid ja andmefailid koos linkidega. Muudatused salvestuvad selles brauseris — jaga teistega allalaaditud failina.</p>
      <div className="mt-6 flex flex-wrap gap-2">
        <input className={`${field} max-w-xs`} placeholder="Otsi…" value={q} onChange={(e) => setQ(e.target.value)} />
        <Button onClick={() => open({ ...empty })}>+ Lisa</Button>
        <Button variant="outline" onClick={() => download("estplast-materjalide-inventuur.html", inventoryToHtml(items, origin), "text/html")}>Lae alla HTML</Button>
        <Button variant="outline" disabled={packing} onClick={packHtml}>{packing ? "Pakin jooniseid…" : "Lae alla HTML + SVG joonised"}</Button>
        <Button variant="outline" onClick={() => download("estplast-materjalide-inventuur.md", inventoryToMarkdown(items, origin), "text/markdown")}>Lae alla MD</Button>
        <Button variant="outline" onClick={() => download("estplast-inventuur.json", JSON.stringify(items, null, 2), "application/json")}>Lae alla JSON</Button>
        <label className="inline-flex cursor-pointer items-center rounded-md border px-3 text-sm font-medium">Impordi JSON
          <input type="file" accept="application/json" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) try { persist(JSON.parse(await f.text())); } catch { alert("Vigane fail"); } }} />
        </label>
        <ConfirmAction trigger={<Button variant="ghost">Taasta algne</Button>} title="Taastada algne nimekiri?" description="Kõik selles brauseris tehtud muudatused kustutatakse. Lae need enne vajadusel alla." confirmLabel="Taasta algne" onConfirm={() => { localStorage.removeItem(KEY); setItems(SEED_INVENTORY); }} />
      </div>

      {edit && (
        <div className="mt-6 grid gap-3 rounded-sm border-2 border-accent p-4 md:grid-cols-2">
          <label className="text-sm font-semibold">Rühm<input list="inv-groups" className={field} value={edit.group} onChange={(e) => setEdit({ ...edit, group: e.target.value })} /></label>
          <datalist id="inv-groups">{groups.map((g) => <option key={g} value={g} />)}</datalist>
          <label className="text-sm font-semibold">Kood<input className={field} value={edit.code} onChange={(e) => setEdit({ ...edit, code: e.target.value })} /></label>
          <label className="text-sm font-semibold md:col-span-2">Pealkiri<input className={field} value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} /></label>
          <label className="text-sm font-semibold">Lingid (üks rida: nimi | aadress)<textarea rows={4} className={field} value={linksText} onChange={(e) => setLinksText(e.target.value)} placeholder="PDF | /kasulikku/joonised/17-uus.pdf" /></label>
          <div className="grid gap-3">
            <label className="text-sm font-semibold">Staatus<select className={field} value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value as InventoryStatus })}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label>
            <label className="text-sm font-semibold">Märkus<input className={field} value={edit.note} onChange={(e) => setEdit({ ...edit, note: e.target.value })} /></label>
          </div>
          <div className="flex gap-2 md:col-span-2"><Button onClick={saveEdit}>Salvesta</Button><Button variant="outline" onClick={() => setEdit(null)}>Tühista</Button></div>
        </div>
      )}

      {groups.map((g) => {
        const rows = shown.filter((i) => i.group === g);
        if (!rows.length) return null;
        return (
          <section key={g} className="mt-10">
            <h2 className="font-display text-2xl uppercase">{g} <span className="text-base text-muted-foreground">({rows.length})</span></h2>
            <div className="mt-3 overflow-x-auto border border-border">
              <table className="w-full text-left text-base">
                <thead className="bg-muted"><tr><th className="p-2">Kood</th><th className="p-2">Pealkiri</th><th className="p-2">Failid</th><th className="p-2">Staatus</th><th className="p-2" /></tr></thead>
                <tbody>{rows.map((i) => (
                  <tr key={i.id} className="border-t border-border align-top">
                    <td className="p-2 font-bold">{i.code}</td>
                    <td className="p-2">{i.title}{i.note && <div className="text-sm text-muted-foreground">{i.note}</div>}</td>
                    <td className="p-2"><div className="flex flex-wrap gap-2">{i.links.map((l) => <a key={l.url} href={l.url} target="_blank" rel="noreferrer" className="font-semibold text-accent underline">{l.label}</a>)}</div></td>
                    <td className="p-2"><select aria-label="Staatus" className={field} value={i.status} onChange={(e) => persist(items.map((x) => (x.id === i.id ? { ...x, status: e.target.value as InventoryStatus } : x)))}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></td>
                    <td className="whitespace-nowrap p-2"><Button size="sm" variant="outline" onClick={() => open(i)}>Muuda</Button> <ConfirmAction trigger={<Button size="sm" variant="destructive">Kustuta</Button>} title={`Kustutada „${i.title}“?`} description="Rida eemaldatakse inventuurist." onConfirm={() => persist(items.filter((x) => x.id !== i.id))} /></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </section>
        );
      })}
    </section>
  );
}
