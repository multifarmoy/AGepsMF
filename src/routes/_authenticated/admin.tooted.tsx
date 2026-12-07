import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { productCatalogue, thermalResistance } from "@/content/product-specs";
import { finnfoamXps } from "@/content/finnfoam-xps";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin/tooted")({
  head: () => ({ meta: [{ title: "Tootespetsifikatsioonid — Estplast töölaud" }, { name: "description", content: "Source-backed Estplast EPS and Finnfoam XPS specifications." }, { property: "og:title", content: "Tootespetsifikatsioonid — Estplast" }, { property: "og:description", content: "Product specifications." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: ProductsAdmin,
});

const cell = (v: string) => `"${(/^[\s]*[=+@\-]/.test(v) ? "'" + v : v).replace(/"/g, '""')}"`;
function csv() {
  const head = ["Toode", "Kategooria", "λD W/(m·K)", "Survetugevus kPa", "Mõõdud mm", "Paksused mm", "R_D 100 mm", "Tehniline leht", "Kontrollitud"];
  const rows = productCatalogue.map((p) => [p.name, p.category, String(p.lambda), String(p.compression), p.dimensions, p.thicknesses.join(" / "), thermalResistance(100, p.lambda).toFixed(2), p.technicalPdf, p.verifiedAt]);
  return "\uFEFF" + [head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
}

function ProductsAdmin() {
  const [q, setQ] = useState("");
  const eps = productCatalogue.filter((p) => `${p.name} ${p.category} ${p.use}`.toLowerCase().includes(q.toLowerCase()));
  const xps = finnfoamXps.filter((p) => `${p.name} ${p.use} ${p.variants.join(" ")}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <section className="space-y-8">
      <div>
        <h1 className="font-display text-4xl uppercase">Tootespetsifikatsioonid</h1>
        <p className="mt-2 max-w-3xl text-lg text-muted-foreground">Allikapõhine tootekataloog, millest toodavad andmed tootelehed, kalkulaator ja paksusefilter. Muudatused tehakse ametlike tootelehtede põhjal; tundmatu väärtus jääb tühjaks, mitte ei laenata teiselt plaadilt.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <input className="h-11 w-full max-w-xs rounded-sm border-2 border-border bg-background px-3" placeholder="Otsi toodet…" value={q} onChange={(e) => setQ(e.target.value)} />
        <Button variant="outline" className="h-11" onClick={() => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv()], { type: "text/csv;charset=utf-8" })); a.download = "estplast-eps-spetsifikatsioonid.csv"; a.click(); }}>Lae alla CSV</Button>
      </div>

      <div>
        <h2 className="mb-3 font-display text-2xl uppercase">Estplast EPS ({eps.length})</h2>
        <div className="overflow-x-auto rounded-sm border-2 border-border">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-muted text-xs uppercase tracking-wider"><tr>{["Toode", "Kasutus", "λD", "kPa", "Mõõdud", "Paksused", "Pakke", "Lingid", "Kontrollitud"].map((h) => <th key={h} className="px-3 py-2">{h}</th>)}</tr></thead>
            <tbody>{eps.map((p) => (
              <tr key={p.slug} className="border-t border-border align-top">
                <td className="px-3 py-2 font-bold"><Link to="/products/$slug" params={{ slug: p.slug }} className="underline">{p.name}</Link></td>
                <td className="px-3 py-2">{p.use}</td>
                <td className="px-3 py-2 font-mono">{p.lambda.toFixed(3)}</td>
                <td className="px-3 py-2 font-mono">{p.compression}</td>
                <td className="px-3 py-2 font-mono">{p.dimensions}</td>
                <td className="px-3 py-2 font-mono">{p.thicknesses.join(" · ")}</td>
                <td className="px-3 py-2">{p.packages.length}{p.note ? " ⚠" : ""}</td>
                <td className="space-x-2 px-3 py-2 whitespace-nowrap"><a className="text-accent underline" href={p.technicalPdf} target="_blank" rel="noreferrer">Tehn. leht</a></td>
                <td className="px-3 py-2 text-muted-foreground">{p.verifiedAt}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </div>

      <div>
        <h2 className="mb-3 font-display text-2xl uppercase">Finnfoam XPS ({xps.length})</h2>
        <div className="overflow-x-auto rounded-sm border-2 border-border">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="bg-muted text-xs uppercase tracking-wider"><tr>{["Toode", "Serv", "Kasutus", "Klassid", "Mõõdud", "Paksused", "λD", "kPa", "Allikas"].map((h) => <th key={h} className="px-3 py-2">{h}</th>)}</tr></thead>
            <tbody>{xps.map((p) => (
              <tr key={p.slug} className="border-t border-border align-top">
                <td className="px-3 py-2 font-bold">{p.name}</td><td className="px-3 py-2">{p.edge}</td><td className="px-3 py-2">{p.use}</td>
                <td className="px-3 py-2 font-mono">{p.variants.join(", ")}</td><td className="px-3 py-2 font-mono">{p.dimensions}</td><td className="px-3 py-2">{p.thicknesses}</td>
                <td className="px-3 py-2 font-mono">{p.lambdaDeclared ?? <span className="text-muted-foreground">teadmata</span>}</td>
                <td className="px-3 py-2 font-mono">{p.compressionKPa ?? <span className="text-muted-foreground">teadmata</span>}</td>
                <td className="px-3 py-2"><a className="text-accent underline" href={p.sourceUrl} target="_blank" rel="noreferrer">finnfoam.ee</a></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </div>
      <p className="text-sm text-muted-foreground">Warmotech termoprofiilide andmed on lehel <Link to="/warmotech" className="underline">/warmotech</Link>. Ametlikud DoP-failid iga EPS-plaadi kohta on Estplastilt veel saamata — lisa need Inventuuri, kui need saabuvad.</p>
    </section>
  );
}
