import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Plus } from "lucide-react";
import { thermalResistance } from "@/content/product-specs";
import {
  deleteManagedProduct,
  productsQueryOptions,
  saveManagedProduct,
  type ManagedProduct,
  type ProductBrand,
} from "@/lib/products.pb";
import { slugify } from "@/lib/cms";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ConfirmAction } from "@/components/admin/ConfirmAction";
import type { EpsPackage } from "@/content/product-packaging";

export const Route = createFileRoute("/_authenticated/admin/tooted")({
  head: () => ({
    meta: [
      { title: "Tootespetsifikatsioonid — Estplast töölaud" },
      { name: "description", content: "Source-backed Estplast EPS and Finnfoam XPS specifications." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: ProductsAdmin,
});

const cell = (v: string) => `"${(/^[\s]*[=+@\-]/.test(v) ? "'" + v : v).replace(/"/g, '""')}"`;

function buildCsv(eps: ManagedProduct[]) {
  const head = [
    "Toode",
    "Kategooria",
    "λD W/(m·K)",
    "Survetugevus kPa",
    "Mõõdud mm",
    "Paksused mm",
    "R_D 100 mm",
    "Tehniline leht",
    "Kontrollitud",
  ];
  const rows = eps.map((p) => {
    const lam = Number(p.lambdaD.replace(",", "."));
    return [
      p.name,
      p.category,
      p.lambdaD,
      p.compressionKPa != null ? String(p.compressionKPa) : "",
      p.dimensions,
      p.thicknesses.join(" / "),
      Number.isFinite(lam) && lam > 0 ? thermalResistance(100, lam).toFixed(2) : "",
      p.technicalPdfUrl,
      p.verifiedAt,
    ];
  });
  return "\uFEFF" + [head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
}

const field = "mt-1 w-full rounded-sm border-2 border-border bg-background px-3 py-2 text-sm";
const lbl = "block text-xs font-bold uppercase tracking-wider text-muted-foreground";

type FormState = {
  id?: string;
  brand: ProductBrand;
  name: string;
  slug: string;
  category: string;
  use: string;
  edge: string;
  variantsText: string;
  lambdaD: string;
  compressionText: string;
  dimensions: string;
  thicknessesText: string;
  packagesJson: string;
  note: string;
  imageUrl: string;
  technicalPdfUrl: string;
  sourceUrl: string;
  verifiedAt: string;
  sortOrder: number;
};

function emptyForm(brand: ProductBrand): FormState {
  return {
    brand,
    name: "",
    slug: "",
    category: brand === "eps" ? "fassaad" : "finnfoam",
    use: "",
    edge: "",
    variantsText: "",
    lambdaD: "",
    compressionText: "",
    dimensions: brand === "eps" ? "1000 × 1200" : "2500 × 600",
    thicknessesText: brand === "eps" ? "50, 100, 150" : "",
    packagesJson: "[]",
    note: "",
    imageUrl: "",
    technicalPdfUrl: "",
    sourceUrl: "",
    verifiedAt: new Date().toISOString().slice(0, 10),
    sortOrder: brand === "eps" ? 50 : 150,
  };
}

function fromProduct(p: ManagedProduct): FormState {
  return {
    id: p.fromDb ? p.id : undefined,
    brand: p.brand,
    name: p.name,
    slug: p.slug,
    category: p.category,
    use: p.use,
    edge: p.edge,
    variantsText: p.variants.join(", "),
    lambdaD: p.lambdaD,
    compressionText: p.compressionKPa != null ? String(p.compressionKPa) : "",
    dimensions: p.dimensions,
    thicknessesText: p.brand === "eps" ? p.thicknesses.join(", ") : p.thicknessesText,
    packagesJson: JSON.stringify(p.packages, null, 2),
    note: p.note,
    imageUrl: p.imageUrl,
    technicalPdfUrl: p.technicalPdfUrl,
    sourceUrl: p.sourceUrl,
    verifiedAt: p.verifiedAt,
    sortOrder: p.sortOrder,
  };
}

function ProductsAdmin() {
  const qc = useQueryClient();
  const { data: all = [], isLoading } = useQuery(productsQueryOptions);
  const [q, setQ] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<FormState>(() => emptyForm("eps"));
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const eps = all
    .filter((p) => p.brand === "eps")
    .filter((p) => `${p.name} ${p.category} ${p.use}`.toLowerCase().includes(q.toLowerCase()));
  const xps = all
    .filter((p) => p.brand === "finnfoam_xps")
    .filter((p) => `${p.name} ${p.use} ${p.variants.join(" ")}`.toLowerCase().includes(q.toLowerCase()));

  function openAdd(brand: ProductBrand) {
    setForm(emptyForm(brand));
    setImageFile(null);
    setPdfFile(null);
    setMsg(null);
    setModalOpen(true);
  }

  function openEdit(p: ManagedProduct) {
    setForm(fromProduct(p));
    setImageFile(null);
    setPdfFile(null);
    setMsg(null);
    setModalOpen(true);
  }

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const slug = (form.slug || slugify(form.name)).trim().toLowerCase();
      if (!slug) throw new Error("Aadress (slug) on kohustuslik.");

      let packages: EpsPackage[] = [];
      if (form.brand === "eps" && form.packagesJson.trim()) {
        try {
          const parsed = JSON.parse(form.packagesJson);
          if (Array.isArray(parsed)) packages = parsed;
        } catch {
          throw new Error("Pakendi andmete JSON on vigane.");
        }
      }

      const thicknesses =
        form.brand === "eps"
          ? form.thicknessesText
              .split(/[,;/\s]+/)
              .map((s) => Number(s.trim()))
              .filter((n) => Number.isFinite(n) && n > 0)
          : [];

      const variants =
        form.brand === "finnfoam_xps"
          ? form.variantsText
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
          : [];

      const compressionKPa = form.compressionText.trim() ? Number(form.compressionText.trim()) : null;

      await saveManagedProduct({
        id: form.id,
        brand: form.brand,
        slug,
        name: form.name,
        category: form.category,
        use: form.use,
        edge: form.edge,
        variants,
        lambdaD: form.lambdaD,
        compressionKPa: compressionKPa != null && Number.isFinite(compressionKPa) ? compressionKPa : null,
        dimensions: form.dimensions,
        thicknesses,
        thicknessesText: form.brand === "finnfoam_xps" ? form.thicknessesText : `${thicknesses.join(" / ")} mm`,
        packages,
        note: form.note,
        imageUrl: form.imageUrl,
        imageFile,
        technicalPdfUrl: form.technicalPdfUrl,
        technicalPdfFile: pdfFile,
        sourceUrl: form.sourceUrl,
        verifiedAt: form.verifiedAt,
        sortOrder: form.sortOrder,
      });

      await qc.invalidateQueries({ queryKey: ["pb-products"] });
      await qc.invalidateQueries({ queryKey: ["admin-overview"] });
      setModalOpen(false);
      setMsg({ ok: true, text: `Toode „${form.name}” salvestati PocketBase kataloogi.` });
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Salvestamine ebaõnnestus." });
    } finally {
      setBusy(false);
    }
  }

  async function onDelete(p: ManagedProduct) {
    try {
      await deleteManagedProduct(p.id);
      await qc.invalidateQueries({ queryKey: ["pb-products"] });
      await qc.invalidateQueries({ queryKey: ["admin-overview"] });
      setMsg({ ok: true, text: `Toode „${p.name}” kustutati.` });
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Kustutamine ebaõnnestus." });
    }
  }

  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl uppercase">Tootespetsifikatsioonid</h1>
          <p className="mt-2 max-w-3xl text-lg text-muted-foreground">
            Allikapõhine tootekataloog PocketBase&apos;is, millest toituvad avalikud EPS- ja Finnfoam XPS-tootelehed ning
            paksusefilter. Tundmatu väärtus jäetakse tühjaks, mitte ei laenata teiselt plaadilt.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => openAdd("eps")}>
            <Plus className="h-4 w-4" aria-hidden /> Lisa toode
          </Button>
        </div>
      </div>

      {msg && (
        <p
          role="status"
          className={`rounded-sm border-2 px-4 py-2 font-semibold ${
            msg.ok ? "border-accent" : "border-destructive text-destructive"
          }`}
        >
          {msg.text}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <input
          className="h-11 w-full max-w-xs rounded-sm border-2 border-border bg-background px-3"
          placeholder="Otsi toodet…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <Button
          variant="outline"
          className="h-11"
          onClick={() => {
            const a = document.createElement("a");
            a.href = URL.createObjectURL(new Blob([buildCsv(eps)], { type: "text/csv;charset=utf-8" }));
            a.download = "estplast-eps-spetsifikatsioonid.csv";
            a.click();
          }}
        >
          Lae alla CSV
        </Button>
      </div>

      {isLoading && <p className="text-muted-foreground">Laen tooteid…</p>}

      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl uppercase">Estplast EPS ({eps.length})</h2>
          <Button size="sm" variant="outline" onClick={() => openAdd("eps")}>
            + Lisa EPS toode
          </Button>
        </div>
        <div className="overflow-x-auto rounded-sm border-2 border-border">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="bg-muted text-xs uppercase tracking-wider">
              <tr>
                {["Toode", "Kasutus", "λD", "kPa", "Mõõdud", "Paksused", "Pakke", "Lingid", "Kontrollitud", "Toimingud"].map(
                  (h) => (
                    <th key={h} className="px-3 py-2">
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {eps.map((p) => (
                <tr key={p.id} className="border-t border-border align-top">
                  <td className="px-3 py-2 font-bold">
                    <Link to="/products/$slug" params={{ slug: p.slug }} className="underline">
                      {p.name}
                    </Link>
                  </td>
                  <td className="px-3 py-2">{p.use}</td>
                  <td className="px-3 py-2 font-mono">{p.lambdaD || "–"}</td>
                  <td className="px-3 py-2 font-mono">{p.compressionKPa ?? "–"}</td>
                  <td className="px-3 py-2 font-mono">{p.dimensions}</td>
                  <td className="px-3 py-2 font-mono">{p.thicknesses.join(" · ")}</td>
                  <td className="px-3 py-2">
                    {p.packages.length}
                    {p.note ? " ⚠" : ""}
                  </td>
                  <td className="space-x-2 whitespace-nowrap px-3 py-2">
                    {p.technicalPdfUrl ? (
                      <a className="text-accent underline" href={p.technicalPdfUrl} target="_blank" rel="noreferrer">
                        Tehn. leht
                      </a>
                    ) : (
                      <span className="text-muted-foreground">–</span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-muted-foreground">{p.verifiedAt}</td>
                  <td className="whitespace-nowrap px-3 py-2">
                    <div className="flex gap-1.5">
                      <Button size="sm" variant="outline" onClick={() => openEdit(p)}>
                        Muuda
                      </Button>
                      <ConfirmAction
                        trigger={
                          <Button size="sm" variant="destructive">
                            Kustuta
                          </Button>
                        }
                        title={`Kustutada „${p.name}“?`}
                        description="Toode eemaldatakse kataloogist jäädavalt."
                        confirmLabel="Kustuta"
                        onConfirm={() => onDelete(p)}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl uppercase">Finnfoam XPS ({xps.length})</h2>
          <Button size="sm" variant="outline" onClick={() => openAdd("finnfoam_xps")}>
            + Lisa Finnfoam XPS
          </Button>
        </div>
        <div className="overflow-x-auto rounded-sm border-2 border-border">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-muted text-xs uppercase tracking-wider">
              <tr>
                {["Toode", "Serv", "Kasutus", "Klassid", "Mõõdud", "Paksused", "λD", "kPa", "Allikas", "Toimingud"].map(
                  (h) => (
                    <th key={h} className="px-3 py-2">
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {xps.map((p) => (
                <tr key={p.id} className="border-t border-border align-top">
                  <td className="px-3 py-2 font-bold">{p.name}</td>
                  <td className="px-3 py-2">{p.edge}</td>
                  <td className="px-3 py-2">{p.use}</td>
                  <td className="px-3 py-2 font-mono">{p.variants.join(", ")}</td>
                  <td className="px-3 py-2 font-mono">{p.dimensions}</td>
                  <td className="px-3 py-2">{p.thicknessesText}</td>
                  <td className="px-3 py-2 font-mono">
                    {p.lambdaD || <span className="text-muted-foreground">teadmata</span>}
                  </td>
                  <td className="px-3 py-2 font-mono">
                    {p.compressionKPa ?? <span className="text-muted-foreground">teadmata</span>}
                  </td>
                  <td className="px-3 py-2">
                    {p.sourceUrl ? (
                      <a className="text-accent underline" href={p.sourceUrl} target="_blank" rel="noreferrer">
                        finnfoam.ee
                      </a>
                    ) : (
                      "–"
                    )}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2">
                    <div className="flex gap-1.5">
                      <Button size="sm" variant="outline" onClick={() => openEdit(p)}>
                        Muuda
                      </Button>
                      <ConfirmAction
                        trigger={
                          <Button size="sm" variant="destructive">
                            Kustuta
                          </Button>
                        }
                        title={`Kustutada „${p.name}“?`}
                        description="Toode eemaldatakse kataloogist jäädavalt."
                        confirmLabel="Kustuta"
                        onConfirm={() => onDelete(p)}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-sm text-muted-foreground">
        Warmotech termoprofiilide andmed on lehel{" "}
        <Link to="/warmotech" className="underline">
          /warmotech
        </Link>
        . Ametlikud DoP-failid ja sõlmjoonised saab hallata{" "}
        <Link to="/admin/inventuur" className="underline">
          Inventuuris
        </Link>
        .
      </p>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogTitle>{form.id ? `Muuda toodet: ${form.name}` : "Lisa uus toode"}</DialogTitle>
          <DialogDescription>
            Salvestatakse PocketBase&apos;i `products` kogusse. Tundmatu tehniline väärtus jäta tühjaks.
          </DialogDescription>

          <form onSubmit={onSave} className="mt-4 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className={lbl}>
                Tootesari
                <select
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value as ProductBrand })}
                  className={field}
                >
                  <option value="eps">Estplast EPS</option>
                  <option value="finnfoam_xps">Finnfoam XPS</option>
                </select>
              </label>
              <label className={lbl}>
                Nimi *
                <input
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      name: e.target.value,
                      slug: form.id ? form.slug : slugify(e.target.value),
                    })
                  }
                  className={field}
                  placeholder={form.brand === "eps" ? "EPS 60 Fassaad" : "Finnfoam FI"}
                />
              </label>
              <label className={lbl}>
                Aadress (slug) *
                <input
                  required
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase() })}
                  className={`${field} font-mono`}
                />
              </label>
              {form.brand === "eps" ? (
                <label className={lbl}>
                  Kategooria
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className={field}
                  >
                    <option value="karkass">Karkass</option>
                    <option value="fassaad">Fassaad</option>
                    <option value="katus">Katus</option>
                    <option value="porand">Põrand</option>
                    <option value="vundament">Vundament</option>
                  </select>
                </label>
              ) : (
                <label className={lbl}>
                  Servaprofiil
                  <input
                    value={form.edge}
                    onChange={(e) => setForm({ ...form, edge: e.target.value })}
                    className={field}
                    placeholder="Sirge serv / Poolsulund / Sulund"
                  />
                </label>
              )}
            </div>

            <label className={lbl}>
              Kasutusala *
              <input
                required
                value={form.use}
                onChange={(e) => setForm({ ...form, use: e.target.value })}
                className={field}
              />
            </label>

            <div className="grid gap-3 sm:grid-cols-3">
              <label className={lbl}>
                λD W/(m·K)
                <input
                  value={form.lambdaD}
                  onChange={(e) => setForm({ ...form, lambdaD: e.target.value })}
                  className={`${field} font-mono`}
                  placeholder={form.brand === "eps" ? "0.039" : "0,034–0,038"}
                />
              </label>
              <label className={lbl}>
                Survetugevus (kPa)
                <input
                  type="number"
                  min={0}
                  value={form.compressionText}
                  onChange={(e) => setForm({ ...form, compressionText: e.target.value })}
                  className={`${field} font-mono`}
                  placeholder="60"
                />
              </label>
              <label className={lbl}>
                Mõõdud (mm)
                <input
                  value={form.dimensions}
                  onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
                  className={`${field} font-mono`}
                  placeholder="1000 × 1200"
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className={lbl}>
                {form.brand === "eps" ? "Paksused mm (komaga eraldatud)" : "Paksuste vahemik"}
                <input
                  value={form.thicknessesText}
                  onChange={(e) => setForm({ ...form, thicknessesText: e.target.value })}
                  className={`${field} font-mono`}
                  placeholder={form.brand === "eps" ? "50, 100, 150, 200" : "50–300 mm"}
                />
              </label>
              {form.brand === "finnfoam_xps" ? (
                <label className={lbl}>
                  Klassid / variandid (komaga)
                  <input
                    value={form.variantsText}
                    onChange={(e) => setForm({ ...form, variantsText: e.target.value })}
                    className={`${field} font-mono`}
                    placeholder="FI-300, FI-400, FI-500"
                  />
                </label>
              ) : (
                <label className={lbl}>
                  Kontrollitud kuupäev
                  <input
                    value={form.verifiedAt}
                    onChange={(e) => setForm({ ...form, verifiedAt: e.target.value })}
                    className={`${field} font-mono`}
                    placeholder="2026-10-18"
                  />
                </label>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className={lbl}>
                Tootefoto (lae fail üles)
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                  className={field}
                />
              </label>
              <label className={lbl}>
                …või pildi URL
                <input
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  className={`${field} font-mono`}
                  placeholder="/assets/..."
                />
              </label>
              <label className={lbl}>
                Tehniline leht PDF (lae üles)
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => setPdfFile(e.target.files?.[0] ?? null)}
                  className={field}
                />
              </label>
              <label className={lbl}>
                {form.brand === "eps" ? "…või PDF URL" : "Allika URL (finnfoam.ee)"}
                <input
                  value={form.brand === "eps" ? form.technicalPdfUrl : form.sourceUrl}
                  onChange={(e) =>
                    form.brand === "eps"
                      ? setForm({ ...form, technicalPdfUrl: e.target.value })
                      : setForm({ ...form, sourceUrl: e.target.value })
                  }
                  className={`${field} font-mono`}
                  placeholder="https://..."
                />
              </label>
            </div>

            {form.brand === "eps" && (
              <label className={lbl}>
                Pakendi andmed (JSON massiiv)
                <textarea
                  rows={4}
                  value={form.packagesJson}
                  onChange={(e) => setForm({ ...form, packagesJson: e.target.value })}
                  className={`${field} font-mono text-xs`}
                />
              </label>
            )}

            <label className={lbl}>
              Märkus (valikuline)
              <input value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} className={field} />
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Tühista
              </Button>
              <Button type="submit" disabled={busy}>
                {busy ? "Salvestan…" : "Salvesta toode"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
