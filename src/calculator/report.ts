import type { RenovationResult } from "./calc";

export type ReportInput = {
  date: string;
  address: string;
  ehrCode: string | null;
  sourceUrl: string | null;
  fetchedAt: string | null;
  lod2: string;
  bim: string;
  renovation: boolean;
  material: { name: string; lambda: number; sourceUrl?: string; declarationDate?: string };
  mm: number;
  wallU: { before: number; after: number };
  windowU: { before: number; after: number; changed: boolean };
  areas: { netWall: number; windows: number; roof: number; floor: number; returns: number };
  /** Selected faces or custom segments, so a staged renovation cannot be mistaken for the whole house. */
  wallScope?: string;
  indoor: number;
  winter: number;
  groundFactor: number;
  estimate: RenovationResult;
  photoEvidence?: string;
};

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
const n = (v: number, d = 2) => (Number.isFinite(v) ? v.toLocaleString("et-EE", { maximumFractionDigits: d, minimumFractionDigits: d }) : "—");
const safeUrl = (u?: string | null) => (u && /^\/[a-z0-9-]/.test(u) ? esc(`https://estplast.ee${u}`) : u && /^https:\/\//.test(u) ? esc(u) : "");

export function reportFilename(address: string, date: string) {
  const slug = address.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "hoone";
  return `renoveerimisaruanne-${slug}-${date}.html`;
}

const STYLE = `<style>@page{size:A4;margin:14mm}body{font:14px/1.45 system-ui,Arial,sans-serif;color:#111;max-width:820px;margin:24px auto;padding:0 16px}h1{font-size:26px;margin:0;text-transform:uppercase}h2{font-size:15px;text-transform:uppercase;border-bottom:3px solid #1f5130;padding-bottom:4px;margin-top:28px;color:#1f5130}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:6px 8px;border-bottom:1px solid #ccc;vertical-align:top}td{text-align:right}.kpi{display:flex;gap:16px;flex-wrap:wrap}.kpi div{flex:1;min-width:150px;border-top:4px solid #1f5130;background:#f2f4f2;padding:10px}.kpi b{display:block;font-size:24px}small,.note{color:#555;font-size:12px}a{color:#1f5130}tr,section{break-inside:avoid}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}</style>`;

/** The building part of the report (data, insulation, U-values, heating power, areas, assumptions). */
export function buildingSections(r: ReportInput): string {
  const e = r.estimate;
  const src = safeUrl(r.sourceUrl);
  const dop = safeUrl(r.material.sourceUrl);
  const row = (label: string, before: string, after: string) => `<tr><th>${label}</th>${r.renovation ? `<td>${before}</td>` : ""}<td><b>${after}</b></td></tr>`;
  return `<section><h2>Hoone andmed ja allikad</h2><table>
<tr><th>EHR kood</th><td>${esc(r.ehrCode ?? "Puudub / käsitsi")}</td></tr>
<tr><th>Andmeallikas</th><td>${src ? `<a href="${src}">Maa- ja Ruumiamet · In-ADS / ETAK</a>` : "Kasutaja sisestatud mõõdud"}</td></tr>
<tr><th>Päritud</th><td>${esc(r.fetchedAt ?? "—")}</td></tr>
<tr><th>LOD2 / 3D</th><td>${esc(r.lod2)}</td></tr><tr><th>BIM</th><td>${esc(r.bim)}</td></tr></table></section>
<section><h2>Valitud soojustus</h2><table>
<tr><th>Materjal</th><td><b>${esc(r.material.name)}</b></td></tr>
<tr><th>Paksus</th><td><b>${r.mm} mm</b></td></tr>
<tr><th>Deklareeritud λD</th><td>${r.material.lambda} W/mK ${dop ? `· <a href="${dop}">DoP ${esc(r.material.declarationDate ?? "")}</a>` : ""}</td></tr></table></section>
<section><h2>U-arvud (W/m²K)</h2><table><tr><th></th>${r.renovation ? "<td>Enne</td>" : ""}<td>${r.renovation ? "Pärast" : "Lahendus"}</td></tr>
${row("Fassaad", n(r.wallU.before, 3), n(r.wallU.after, 3))}
${row(`Aknad/uksed${r.windowU.changed ? " (vahetatud)" : ""}`, n(r.windowU.before, 2), n(r.windowU.after, 2))}
${row("Välispiirete keskmine Uhouse", n(e.beforeU, 3), n(e.afterU, 3))}</table></section>
<section><h2>Küttevõimsus talvel</h2><div class="kpi">${r.renovation ? `<div>Enne<b>${n(e.beforeKw)} kW</b></div>` : ""}<div>${r.renovation ? "Pärast" : "Soojakadu"}<b>${n(e.afterKw)} kW</b></div>${r.renovation ? `<div>Sääst<b>${n(e.savedKw)} kW</b><small>${n(e.savedPercent, 1)}% väiksem</small></div>` : ""}</div></section>
<section><h2>Pindalad (m²)</h2><table>
${r.wallScope ? `<tr><th>Soojustatavad seinad</th><td>${esc(r.wallScope)}</td></tr>` : ""}
<tr><th>Fassaad neto (sh rõdusüvendid ${n(r.areas.returns, 1)})</th><td>${n(r.areas.netWall, 1)}</td></tr>
<tr><th>Aknad ja uksed</th><td>${n(r.areas.windows, 1)}</td></tr><tr><th>Katus</th><td>${n(r.areas.roof, 1)}</td></tr>
<tr><th>Põrand pinnasel</th><td>${n(r.areas.floor, 1)}</td></tr><tr><th>Kokku</th><td><b>${n(e.area, 1)}</b></td></tr></table></section>
<section><h2>Arvutuse eeldused</h2><ul>
${r.photoEvidence ? `<li>${esc(r.photoEvidence)} Fotohinnang ei ole kohapealne mõõdistus; avanemisviis ja Uw pole fotolt teada.</li>` : ""}
<li>Sisetemperatuur ${r.indoor} °C, talve mediaan ${r.winter} °C (ΔT ${n(Math.max(0, r.indoor - r.winter), 1)} K) — kasutaja eeldus, mitte kohalik ilmaandmete rida.</li>
<li>Põranda pinnase temperatuuritegur ${r.groundFactor} (lihtsustus; täpne arvutus EN ISO 13370).</li>
<li>Uhouse = Σ(U×A)/ΣA; võimsus = ΔT × Σ(U×A×tegur)/1000.</li>
<li>Olemasolevad U-arvud, aknad ja kõrgus on eeldused, mis vajavad kohapealset kinnitamist.</li>
<li>Ei sisalda ventilatsiooni, õhulekkeid, külmasildu, päikesesoojust ega küttesüsteemi kasutegurit. Ei ole energiamärgis ega küttekoormuse projekt.</li></ul></section>`;
}

/** Self-contained printable HTML report; open it and use Print → Save as PDF. */
export function buildReportHtml(r: ReportInput): string {
  return `<!doctype html><html lang="et"><head><meta charset="utf-8"><title>Renoveerimisaruanne – ${esc(r.address)}</title>
${STYLE}</head><body>
<p class="note">Estplast Tootmine AS · Hinnanguline renoveerimisaruanne · ${esc(r.date)}</p>
<h1>${esc(r.address)}</h1>
${buildingSections(r)}
<p class="note">Pakkumine ja täpsustused: Estplast Tootmine AS · estplast.ee · Aknad: kvaliteetaken.ee · Termoprofiilid: warmotech.com</p>
</body></html>`;
}

export type ProjectReport = {
  date: string;
  title: string;
  /** Technical summary rows: [label, value]. */
  technical: [string, string][];
  building: ReportInput | null;
  bom: { rows: { name: string; qty: number; unit: string; price: number; sum: number; note?: string; tag?: string }[]; net: number; vat: number; total: number };
  vatPct: number;
  notes: string[];
};

/** One printable document: technical summary first, building heat loss, then the BOM with prices and VAT. */
export function buildProjectHtml(p: ProjectReport): string {
  const money = (v: number) => (v > 0 ? `${n(v, 2)} €` : "");
  const bomRows = p.bom.rows.map((r) => `<tr><th>${r.tag ? `[${esc(r.tag)}] ` : ""}${esc(r.name)}${r.note ? `<br><small>${esc(r.note)}</small>` : ""}</th><td>${n(r.qty, r.qty % 1 ? 2 : 0)} ${esc(r.unit)}</td><td>${r.price > 0 ? n(r.price, 2) + " €" : "______"}</td><td>${r.sum > 0 ? money(r.sum) : "______"}</td></tr>`).join("");
  return `<!doctype html><html lang="et"><head><meta charset="utf-8"><title>${esc(p.title)}</title>${STYLE}</head><body>
<p class="note">Estplast Tootmine AS · Soojustuse projekt ja materjalide nimekiri · ${esc(p.date)}</p>
<h1>${esc(p.title)}</h1>
<section><h2>Tehniline kokkuvõte</h2><table>${p.technical.map(([k, v]) => `<tr><th>${esc(k)}</th><td><b>${esc(v)}</b></td></tr>`).join("")}</table></section>
${p.building ? buildingSections(p.building) : ""}
<section><h2>Materjalid ja hinnad</h2><table><tr><th>Toode</th><td>Kogus</td><td>Ühikuhind (km-ta)</td><td>Summa</td></tr>${bomRows}
<tr><th>Kokku km-ta</th><td></td><td></td><td><b>${p.bom.net > 0 ? money(p.bom.net) : "______"}</b></td></tr>
<tr><th>Käibemaks ${p.vatPct}%</th><td></td><td></td><td>${p.bom.net > 0 ? money(p.bom.vat) : "______"}</td></tr>
<tr><th>Kokku koos käibemaksuga</th><td></td><td></td><td><b>${p.bom.net > 0 ? money(p.bom.total) : "______"}</b></td></tr></table></section>
${p.notes.length ? `<section><h2>Märkused</h2><ul>${p.notes.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></section>` : ""}
<p class="note">Pakkumine ja täpsustused: Estplast Tootmine AS · estplast.ee · Termoprofiilid: warmotech.com</p>
</body></html>`;
}
