import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { ConfirmAction } from "@/components/admin/ConfirmAction";
import { inventoryToHtml, inventoryToMarkdown, type InventoryStatus } from "@/content/inventory";
import {
  deleteInventoryItem,
  inventoryQueryOptions,
  removeInventoryUploadedFile,
  saveInventoryItem,
  updateInventoryStatus,
  type ManagedInventoryItem,
} from "@/lib/inventory.pb";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin/inventuur")({
  head: () => ({
    meta: [
      { title: "Materjalide inventuur — Estplast" },
      { name: "description", content: "Living list of Estplast drawings, data sheets and guides with download links." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: InventoryPage,
});

const STATUSES: InventoryStatus[] = ["kontrollimisel", "kinnitatud", "uus", "puudu"];
const field = "w-full rounded-sm border-2 border-border bg-background px-2 py-1.5";
const emptyEdit = {
  id: undefined as string | undefined,
  group: "Sõlmjoonised",
  code: "",
  title: "",
  links: [] as { label: string; url: string }[],
  uploadedFiles: [] as { name: string; url: string; ext: string }[],
  note: "",
  status: "uus" as InventoryStatus,
};

function download(name: string, text: string, type: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

function InventoryPage() {
  const qc = useQueryClient();
  const { data: items = [], isLoading } = useQuery(inventoryQueryOptions);
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<typeof emptyEdit | null>(null);
  const [linksText, setLinksText] = useState("");
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [packing, setPacking] = useState(false);

  const groups = useMemo(() => [...new Set(items.map((i) => i.group))], [items]);
  const shown = items.filter((i) => !q || `${i.code} ${i.title} ${i.note}`.toLowerCase().includes(q.toLowerCase()));

  function open(item: ManagedInventoryItem | typeof emptyEdit) {
    setEdit({
      id: "fromDb" in item && item.fromDb ? item.id : undefined,
      group: item.group,
      code: item.code,
      title: item.title,
      links: item.links.filter((l) => !l.url.includes("/api/files/")),
      uploadedFiles: "uploadedFiles" in item ? item.uploadedFiles : [],
      note: item.note,
      status: item.status,
    });
    setLinksText(
      item.links
        .filter((l) => !l.url.includes("/api/files/"))
        .map((l) => `${l.label} | ${l.url}`)
        .join("\n"),
    );
    setNewFiles([]);
    setMsg("");
  }

  async function saveEdit() {
    if (!edit || !edit.title.trim()) return;
    setBusy(true);
    setMsg("");
    try {
      const links = linksText
        .split("\n")
        .map((l) => l.split("|").map((s) => s.trim()))
        .filter(([a, b]) => a && b)
        .map(([label, url]) => ({ label, url }));
      await saveInventoryItem({
        id: edit.id,
        group: edit.group,
        code: edit.code,
        title: edit.title,
        status: edit.status,
        note: edit.note,
        links,
        newFiles,
      });
      await qc.invalidateQueries({ queryKey: ["pb-inventory"] });
      await qc.invalidateQueries({ queryKey: ["admin-overview"] });
      setEdit(null);
      setNewFiles([]);
      setMsg("Salvestatud PocketBase inventuuri.");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Salvestamine ebaõnnestus.");
    } finally {
      setBusy(false);
    }
  }

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  async function packHtml() {
    setPacking(true);
    const packed: Record<string, string> = {};
    const urls = [
      ...new Set(items.flatMap((i) => i.links.map((l) => l.url)).filter((u) => u.endsWith(".svg"))),
    ];
    await Promise.all(
      urls.map(async (u) => {
        try {
          const r = await fetch(u);
          if (!r.ok) return;
          const b = new Uint8Array(await r.arrayBuffer());
          let bin = "";
          for (const c of b) bin += String.fromCharCode(c);
          packed[u] = `data:image/svg+xml;base64,${btoa(bin)}`;
        } catch {
          /* keep online link */
        }
      }),
    );
    download("estplast-materjalide-inventuur.html", inventoryToHtml(items, origin, packed), "text/html");
    setPacking(false);
  }

  return (
    <section>
      <h1 className="font-display text-4xl uppercase">Materjalide inventuur</h1>
      <p className="mt-2 max-w-2xl text-lg text-muted-foreground">
        Kõik sõlmjoonised, andmelehed, juhendid ja failid (PDF, DWG, SVG, MD) ühes ühises PocketBase kogus. Üles laetud
        faile saab kohe lisada ka Lehed redaktori sõlmjoonise- ja lingiplokkidesse.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        <input className={`${field} max-w-xs`} placeholder="Otsi…" value={q} onChange={(e) => setQ(e.target.value)} />
        <Button onClick={() => open({ ...emptyEdit })}>+ Lisa</Button>
        <Button
          variant="outline"
          onClick={() => download("estplast-materjalide-inventuur.html", inventoryToHtml(items, origin), "text/html")}
        >
          Lae alla HTML
        </Button>
        <Button variant="outline" disabled={packing} onClick={packHtml}>
          {packing ? "Pakin jooniseid…" : "Lae alla HTML + SVG joonised"}
        </Button>
        <Button
          variant="outline"
          onClick={() => download("estplast-materjalide-inventuur.md", inventoryToMarkdown(items, origin), "text/markdown")}
        >
          Lae alla MD
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            download("estplast-inventuur.json", JSON.stringify(items, null, 2), "application/json")
          }
        >
          Lae alla JSON
        </Button>
      </div>

      {msg && (
        <p role="status" className="mt-4 font-semibold text-accent">
          {msg}
        </p>
      )}
      {isLoading && <p className="mt-4 text-muted-foreground">Laen inventuuri…</p>}

      {edit && (
        <div className="mt-6 grid gap-3 rounded-sm border-2 border-accent bg-card p-4 md:grid-cols-2">
          <label className="text-sm font-semibold">
            Rühm
            <input
              list="inv-groups"
              className={field}
              value={edit.group}
              onChange={(e) => setEdit({ ...edit, group: e.target.value })}
            />
          </label>
          <datalist id="inv-groups">
            {groups.map((g) => (
              <option key={g} value={g} />
            ))}
          </datalist>
          <label className="text-sm font-semibold">
            Kood
            <input className={field} value={edit.code} onChange={(e) => setEdit({ ...edit, code: e.target.value })} />
          </label>
          <label className="text-sm font-semibold md:col-span-2">
            Pealkiri *
            <input
              className={field}
              value={edit.title}
              onChange={(e) => setEdit({ ...edit, title: e.target.value })}
            />
          </label>
          <div className="space-y-2 md:col-span-2">
            <label className="block text-sm font-semibold">
              Lae üles failid (PDF, DWG, SVG, MD — kuni 25 MB/fail)
              <input
                type="file"
                multiple
                accept=".pdf,.dwg,.svg,.md,application/pdf,image/svg+xml,text/markdown"
                className={`${field} mt-1`}
                onChange={(e) => setNewFiles(Array.from(e.target.files ?? []))}
              />
            </label>
            {newFiles.length > 0 && (
              <p className="text-xs text-muted-foreground">
                Lisamisel: {newFiles.map((f) => f.name).join(", ")}
              </p>
            )}
            {edit.uploadedFiles.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {edit.uploadedFiles.map((f) => (
                  <span
                    key={f.name}
                    className="inline-flex items-center gap-2 rounded-sm border border-border bg-muted px-2 py-1 text-xs"
                  >
                    <a href={f.url} target="_blank" rel="noreferrer" className="font-bold text-accent underline">
                      {f.name}
                    </a>
                    {edit.id && (
                      <button
                        type="button"
                        className="font-bold text-destructive"
                        onClick={async () => {
                          await removeInventoryUploadedFile(edit.id!, f.name);
                          setEdit({
                            ...edit,
                            uploadedFiles: edit.uploadedFiles.filter((x) => x.name !== f.name),
                          });
                          await qc.invalidateQueries({ queryKey: ["pb-inventory"] });
                        }}
                      >
                        ×
                      </button>
                    )}
                  </span>
                ))}
              </div>
            )}
          </div>
          <label className="text-sm font-semibold">
            Välised / staatilised lingid (üks rida: nimi | aadress)
            <textarea
              rows={4}
              className={field}
              value={linksText}
              onChange={(e) => setLinksText(e.target.value)}
              placeholder="PDF | /kasulikku/joonised/17-uus.pdf"
            />
          </label>
          <div className="grid gap-3">
            <label className="text-sm font-semibold">
              Staatus
              <select
                className={field}
                value={edit.status}
                onChange={(e) => setEdit({ ...edit, status: e.target.value as InventoryStatus })}
              >
                {STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold">
              Märkus
              <input className={field} value={edit.note} onChange={(e) => setEdit({ ...edit, note: e.target.value })} />
            </label>
          </div>
          <div className="flex gap-2 md:col-span-2">
            <Button disabled={busy} onClick={saveEdit}>
              {busy ? "Salvestan…" : "Salvesta"}
            </Button>
            <Button variant="outline" disabled={busy} onClick={() => setEdit(null)}>
              Tühista
            </Button>
          </div>
        </div>
      )}

      {groups.map((g) => {
        const rows = shown.filter((i) => i.group === g);
        if (!rows.length) return null;
        return (
          <section key={g} className="mt-10">
            <h2 className="font-display text-2xl uppercase">
              {g} <span className="text-base text-muted-foreground">({rows.length})</span>
            </h2>
            <div className="mt-3 overflow-x-auto border border-border">
              <table className="w-full text-left text-base">
                <thead className="bg-muted">
                  <tr>
                    <th className="p-2">Kood</th>
                    <th className="p-2">Pealkiri</th>
                    <th className="p-2">Failid</th>
                    <th className="p-2">Staatus</th>
                    <th className="p-2" />
                  </tr>
                </thead>
                <tbody>
                  {rows.map((i) => (
                    <tr key={i.id} className="border-t border-border align-top">
                      <td className="p-2 font-bold">{i.code}</td>
                      <td className="p-2">
                        {i.title}
                        {i.note && <div className="text-sm text-muted-foreground">{i.note}</div>}
                      </td>
                      <td className="p-2">
                        <div className="flex flex-wrap gap-2">
                          {i.links.map((l) => (
                            <a
                              key={`${l.label}-${l.url}`}
                              href={l.url}
                              target="_blank"
                              rel="noreferrer"
                              className="font-semibold text-accent underline"
                            >
                              {l.label}
                            </a>
                          ))}
                        </div>
                      </td>
                      <td className="p-2">
                        <select
                          aria-label="Staatus"
                          className={field}
                          value={i.status}
                          onChange={async (e) => {
                            await updateInventoryStatus(i.id, e.target.value as InventoryStatus);
                            await qc.invalidateQueries({ queryKey: ["pb-inventory"] });
                          }}
                        >
                          {STATUSES.map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                      <td className="whitespace-nowrap p-2">
                        <Button size="sm" variant="outline" onClick={() => open(i)}>
                          Muuda
                        </Button>{" "}
                        <ConfirmAction
                          trigger={
                            <Button size="sm" variant="destructive">
                              Kustuta
                            </Button>
                          }
                          title={`Kustutada „${i.title}“?`}
                          description="Rida ja sellega seotud üles laetud failid eemaldatakse inventuurist."
                          onConfirm={async () => {
                            await deleteInventoryItem(i.id);
                            await qc.invalidateQueries({ queryKey: ["pb-inventory"] });
                          }}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}
    </section>
  );
}
