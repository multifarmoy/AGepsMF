import { productCatalogue } from "./product-specs";

export type InventoryStatus = "kinnitatud" | "kontrollimisel" | "uus" | "puudu";
export type InventoryItem = { id: string; group: string; code: string; title: string; links: { label: string; url: string }[]; note: string; status: InventoryStatus };

const drawings: [string, string, string][] = [
  ["01", "Vundamendi perimeetri horisontaalne soojustus", "01-vundamendi-perimeetri-horisontaalne-soojustus"],
  ["02", "Välimise soojusisolatsiooniga seina ühendus lintvundamendi ja põrandaga", "02-valimise-soojusisolatsiooniga-seina-uhendus-lintvundamendi-ja-porandaga"],
  ["03", "Kihilise vundamendi ühendus seina soojustusega", "03-kihilise-vundamendi-uhendus-seina-soojustusega"],
  ["04", "Keldri seina (vundamendi) soojustus", "04-keldri-seina-vundamendi-soojustus"],
  ["05", "Renoveeritavate paneelmajade keldriga sokli soojusisolatsioon", "05-renoveeritavate-paneelmajade-keldriga-sokli-soojusisolatsioon"],
  ["06", "Pinnasel paikneva põranda, sokli ja välisseina soojustus", "06-pinnasel-paikneva-poranda-sokli-ja-valisseina-soojustus"],
  ["07", "Akna paiknemine soojustuse tasapinnas (tuulduv fassaad, horisontaallõige)", "07-akna-paiknemine-soojustuse-tasapinnas-tuulduv-fassaad-horisontaalloige"],
  ["08", "Akna paiknemine soojustuse tasapinnas (tuulduv fassaad, vertikaallõige)", "08-akna-paiknemine-soojustuse-tasapinnas-tuulduv-fassaad-vertikaalloige"],
  ["09", "Akna paiknemine soojustuse tasapinnas (mittetuulduv fassaad)", "09-akna-paiknemine-soojustuse-tasapinnas-mittetuulduv-fassaad"],
  ["10", "Vihmaveetoru kinnitus soojustatud seinale", "10-vihmaveetoru-kinnitus-soojustatud-seinale"],
  ["12", "Soojusisolatsioon teraskonstruktsioonist hoone seintes ja katusel (katuse ja seina lõige)", "12-soojusisolatsioon-teraskonstruktsioonist-hoone-seintes-ja-katusel-katuse-ja-sein"],
  ["13", "Soojusisolatsioon teraskonstruktsioonist hoone seintes ja katusel (karniisi sõlm)", "13-soojusisolatsioon-teraskonstruktsioonist-hoone-seintes-ja-katusel-karniisi-solm"],
  ["14", "Sarikatevahelise soojusisolatsiooniga viilkatuse ühendus seinaga (räästas)", "14-sarikatevahelise-soojusisolatsiooniga-viilkatuse-uhendus-seinaga-raastas"],
  ["15", "Sarikate kohal oleva soojusisolatsiooniga viilkatuse ühendus seinaga", "15-sarikate-kohal-oleva-soojusisolatsiooniga-viilkatuse-uhendus-seinaga"],
  ["16", "Lamekatusega hoone katuse, parapeti ja fassaadi soojustamine", "16-lamekatusega-hoone-katuse-parapeti-ja-fassaadi-soojustamine"],
];

const guides: [string, string, string][] = [
  ["G01", "Fassaadide soojustus- ja renoveerimistööde abimaterjalid korteriühistutele", "fassaadide-renoveerimise-abimaterjal"],
  ["G02", "Fassaadide hingamise arvutus", "fassaadide-hingamise-arvutus"],
  ["G03", "Elamute ehitusfüüsikaline uuring", "elamute-ehitusfuusikaline-uuring"],
  ["G04", "Suurpaneelelamute uuringu lõppraport", "suurpaneelelamute-uuringu-loppraport"],
  ["G05", "Tulekindel ehitus EPS-ga", "tulekindel-ehitus-eps-ga"],
  ["G06", "Jääkide kogumise juhend", "jaakide-kogumise-juhend"],
  ["G07", "Keskkonnadeklaratsioon (EPD)", "keskkonnadeklaratsioon"],
  ["P01", "Akende paigaldus nurgikutega on ajalugu", "akende-paigaldus-nurgikutega-on-ajalugu"],
  ["P02", "Soojusta tõhusalt, säästa energialt", "estplast-soojusta-tohusalt-saasta-energialt"],
  ["P03", "Mis on EPS?", "mis-on-eps"],
];

const base = (o: Omit<InventoryItem, "id" | "note" | "status">): InventoryItem => ({ ...o, id: `${o.group}-${o.code}`, note: "", status: "kontrollimisel" });

export const SEED_INVENTORY: InventoryItem[] = [
  ...drawings.map(([code, title, f]) => base({ group: "Sõlmjoonised", code, title, links: ["pdf", "dwg", "svg"].map((x) => ({ label: x.toUpperCase(), url: `/kasulikku/joonised/${f}.${x}` })) })),
  ...productCatalogue.map((p) => base({ group: "EPS andmelehed", code: p.slug, title: `${p.name} · λD ${p.lambda} · ${p.compression} kPa · ${p.thicknesses.join("/")} mm`, links: [{ label: "Tootelehekülg", url: `/products/${p.slug}` }, { label: "PDF", url: p.technicalPdf }] })),
  ...guides.map(([code, title, slug]) => base({ group: "Juhendid ja infolehed", code, title, links: [{ label: "Veebis", url: `/kasulikku/${slug}` }, { label: "MD", url: `/kasulikku/${slug}.md` }, ...(slug === "keskkonnadeklaratsioon" ? [{ label: "PDF", url: "/kasulikku/keskkonnadeklaratsioon.pdf" }] : [])] })),
  ...[["estplast-eps.md", "Estplast EPS tooted, näitajad, pakendid"], ["finnfoam.md", "Finnfoam XPS tooted"], ["warmotech.md", "Warmotech termoprofiilid"]].map(([f, t]) => base({ group: "Andmefailid", code: f, title: t, links: [{ label: "MD", url: `/data/${f}` }] })),
  base({ group: "Andmefailid", code: "llms.txt", title: "Masinloetav kokkuvõte otsingumootoritele", links: [{ label: "TXT", url: "/llms.txt" }] }),
];

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export function inventoryToMarkdown(items: InventoryItem[], origin: string): string {
  const groups = [...new Set(items.map((i) => i.group))];
  return [`# Estplast — tehniliste materjalide inventuur`, "", ...groups.flatMap((g) => [`## ${g}`, "", "| Kood | Pealkiri | Failid | Staatus | Märkus |", "|---|---|---|---|---|",
    ...items.filter((i) => i.group === g).map((i) => `| ${i.code} | ${i.title.replace(/\|/g, "/")} | ${i.links.map((l) => `[${l.label}](${l.url.startsWith("/") ? origin + l.url : l.url})`).join(" · ")} | ${i.status} | ${i.note.replace(/\|/g, "/")} |`), ""])].join("\n");
}

/** packed: SVG url → data URI; packed drawings open offline and show a thumbnail. */
export function inventoryToHtml(items: InventoryItem[], origin: string, packed: Record<string, string> = {}): string {
  const href = (u: string) => packed[u] ?? (u.startsWith("/") ? origin + u : u);
  const thumbs = (i: InventoryItem) => i.links.filter((l) => packed[l.url]).map((l) => `<br><a href="${packed[l.url]}" download="${esc(l.url.split("/").pop() ?? "joonis.svg")}"><img src="${packed[l.url]}" alt="" style="max-width:220px;max-height:140px;border:1px solid #bbb;margin-top:4px;background:#fff"></a>`).join("");
  const groups = [...new Set(items.map((i) => i.group))];
  const rows = groups.map((g) => `<h2>${esc(g)}</h2><table><tr><th>Kood</th><th>Pealkiri</th><th>Failid</th><th>Staatus</th><th>Märkus</th></tr>${items.filter((i) => i.group === g).map((i) => `<tr><td>${esc(i.code)}</td><td>${esc(i.title)}</td><td>${i.links.map((l) => `<a href="${esc(href(l.url))}">${esc(l.label)}</a>`).join(" · ")}${thumbs(i)}</td><td>${esc(i.status)}</td><td>${esc(i.note)}</td></tr>`).join("")}</table>`).join("");
  return `<!doctype html><html lang="et"><meta charset="utf-8"><title>Estplast — materjalide inventuur</title><style>body{font:14px/1.45 Arial,sans-serif;max-width:960px;margin:24px auto;padding:0 16px}h1,h2{color:#0B3D2C}table{border-collapse:collapse;width:100%;font-size:12.5px}th{background:#0B3D2C;color:#fff;text-align:left}th,td{border:1px solid #bbb;padding:5px 7px;vertical-align:top}a{color:#0B3D2C}@page{size:A4;margin:14mm}</style><body><h1>Estplast — tehniliste materjalide inventuur</h1><p>Kokku ${items.length} kirjet · ${new Date().toLocaleDateString("et-EE")}</p>${rows}</body></html>`;
}
