import { Link } from "@tanstack/react-router";
import { FileText, BookOpen, ExternalLink } from "lucide-react";
import { finnfoamXpsSpecs } from "@/content/finnfoam-xps-specs";
import { finnfoamPir } from "@/content/finnfoam-pir";
import { useT, useTr } from "@/lib/i18n";
import { productIntro } from "@/content/product-extra";
const finnfoamLogo = { url: "/assets/finnfoam-group-logo.jpg" } as const;
const ffFloorInstall = { url: "/assets/ff-floor/ff-floor-paigaldus.png" } as const;
export function FinnfoamLogo() {
  return <img src={finnfoamLogo.url} alt="FF · Part of Finnfoam Group" width={1920} height={382} className="h-auto w-64 max-w-full shrink-0 object-contain" />;
}

type L4 = { et: string; en: string; ru: string; lv: string };
type Guide = { slug: string; label: L4 };
type Doc = { name: string; url: string };

const card = "flex min-w-0 items-start gap-3 rounded-sm border-2 border-border bg-card p-3 text-sm font-semibold hover:border-accent";

/** Two-column "Guides" + "Documents" block used on the XPS and PIR pages. */
function GuidesAndDocs({ guides, docs, extra }: { guides: Guide[]; docs: Doc[]; extra?: React.ReactNode }) {
  const tr = useTr();
  return <section id="juhendid" className="border-b-2 border-border bg-muted/40"><div className="container-editorial grid gap-6 py-8 md:grid-cols-2 md:py-10">
    <div className="min-w-0">
      <h2 className="font-display text-2xl uppercase">{tr({ et: "Juhendid", en: "Guides", ru: "Руководства", lv: "Ceļveži" })}</h2>
      <ul className="mt-3 grid gap-2">
        {extra}
        {guides.map((g) => <li key={g.slug}><Link to="/kasulikku/$slug" params={{ slug: g.slug }} className={card}><BookOpen size={20} className="mt-0.5 shrink-0 text-accent" aria-hidden /><span className="min-w-0">{tr(g.label)}</span></Link></li>)}
        <li><Link to="/andmed/$brand" params={{ brand: "finnfoam" }} className={card}><FileText size={20} className="mt-0.5 shrink-0 text-accent" aria-hidden /><span className="min-w-0">{tr({ et: "Kõigi Finnfoami toodete tehnilised andmed", en: "Technical data for all Finnfoam products", ru: "Технические данные всех продуктов Finnfoam", lv: "Visu Finnfoam produktu tehniskie dati" })}</span></Link></li>
      </ul>
    </div>
    <div className="min-w-0">
      <h2 className="font-display text-2xl uppercase">{tr({ et: "Toimivusdeklaratsioonid", en: "Declarations of performance", ru: "Декларации характеристик", lv: "Ekspluatācijas īpašību deklarācijas" })}</h2>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {docs.map((d) => <li key={d.url}><a href={d.url} target="_blank" rel="noopener noreferrer" className="flex min-w-0 items-center gap-2 rounded-sm border-2 border-border bg-card px-3 py-2 text-sm font-semibold hover:border-accent"><FileText size={16} className="shrink-0 text-accent" aria-hidden /><span className="min-w-0 truncate">DoP · {d.name}</span><ExternalLink size={14} className="ml-auto shrink-0" aria-hidden /></a></li>)}
      </ul>
    </div>
  </div></section>;
}

const XPS_GUIDES: Guide[] = [
  { slug: "mis-on-finnfoam", label: { et: "Mis on Finnfoam? Soojustus sinna, kus on märg ja raske", en: "What is Finnfoam? Insulation for wet and heavy places", ru: "Что такое Finnfoam? Утепление там, где влажно и тяжело", lv: "Kas ir Finnfoam? Siltumizolācija mitrām un noslogotām vietām" } },
  { slug: "eps-ja-xps-koormus-ja-soojustusnaitajad", label: { et: "EPS ja XPS – koormus- ja soojustusnäitajad", en: "EPS and XPS – load and insulation values", ru: "EPS и XPS – нагрузка и теплоизоляция", lv: "EPS un XPS – slodzes un siltumizolācijas rādītāji" } },
];

export function XpsGuidesAndDocs() {
  const seen = new Set<string>();
  const docs: Doc[] = [];
  for (const list of Object.values(finnfoamXpsSpecs)) for (const c of list) if (c.dopUrl && !seen.has(c.dopUrl)) { seen.add(c.dopUrl); docs.push({ name: c.name, url: c.dopUrl }); }
  return <GuidesAndDocs guides={XPS_GUIDES} docs={docs} />;
}

const PIR_GUIDES: Guide[] = [
  { slug: "ff-pir-katused", label: { et: "FF-PIR väikse kaldega ja lamekatustel", en: "FF-PIR on low-slope and flat roofs", ru: "FF-PIR на малоуклонных и плоских крышах", lv: "FF-PIR mazas slīpuma un plakanajiem jumtiem" } },
  { slug: "koige-soojemad-lahendused", label: { et: "Kõige soojemad lahendused", en: "The warmest solutions", ru: "Самые тёплые решения", lv: "Siltākie risinājumi" } },
];

export function PirGuidesAndDocs() {
  const tr = useTr();
  const seen = new Set<string>();
  const docs: Doc[] = [];
  for (const p of finnfoamPir) if (p.dopUrl && !seen.has(p.dopUrl)) { seen.add(p.dopUrl); docs.push({ name: p.facing === "alu" ? "FF-PIR AL" : p.name, url: p.dopUrl }); }
  const extra = <li><Link to="/tooted/finnfoam/pir/paigaldusjuhend" className={card}><BookOpen size={20} className="mt-0.5 shrink-0 text-accent" aria-hidden /><span className="min-w-0">{tr({ et: "FF-PIR betoonelementide paigaldusjuhend", en: "FF-PIR installation guide for concrete elements", ru: "Инструкция по монтажу FF-PIR в бетонных элементах", lv: "FF-PIR montāžas instrukcija betona elementiem" })}</span></Link></li>;
  return <GuidesAndDocs guides={PIR_GUIDES} docs={docs} extra={extra} />;
}

/** Sub-page navigation for the Finnfoam section. */
export function FinnfoamSubnav({ current }: { current: "hub" | "group" | "history" | "xps" | "pir" }) {
  const tr = useTr();
  const items = [
    { k: "hub", to: "/tooted/finnfoam", label: tr({ et: "Ülevaade", en: "Overview", ru: "Обзор", lv: "Pārskats" }) },
    { k: "xps", to: "/tooted/finnfoam/xps", label: "XPS" },
    { k: "pir", to: "/tooted/finnfoam/pir", label: "FF-PIR" },
    { k: "group", to: "/tooted/finnfoam/group", label: tr({ et: "Kontsern", en: "Group", ru: "Концерн", lv: "Koncerns" }) },
    { k: "history", to: "/tooted/finnfoam/ajalugu", label: tr({ et: "Ajalugu", en: "History", ru: "История", lv: "Vēsture" }) },
  ] as const;
  return <nav aria-label="Finnfoam" className="border-b-2 border-border bg-background"><div className="container-editorial flex flex-col gap-4 py-4 lg:flex-row lg:items-center lg:justify-between"><FinnfoamLogo /><ul className="flex flex-wrap gap-2">
    {items.map((i) => <li key={i.k}><Link to={i.to} aria-current={current === i.k ? "page" : undefined} className={`inline-block rounded-sm border-2 px-4 py-2 text-sm font-bold uppercase ${current === i.k ? "border-accent bg-accent text-accent-foreground" : "border-border hover:border-accent"}`}>{i.label}</Link></li>)}
  </ul></div></nav>;
}

/** Set to false to hide the FF-Floor (Finnfoam EPS) card from the Finnfoam hub. */
export const SHOW_FF_FLOOR = true;

/** Finnfoam's own EPS slab-foundation board; links only to finnfoam.ee. */
export function FfFloorCard() {
  const tr = useTr();
  const { lang } = useT();
  if (!SHOW_FF_FLOOR) return null;
  return <section className="border-b-2 border-border"><div className="container-editorial py-8 md:py-10">
    <article id="ff-floor" className="min-w-0 max-w-4xl rounded-sm border-2 border-border bg-card p-3">
      <p className="text-sm font-bold uppercase text-accent">Finnfoam · FF-Floor</p>
      <h2 className="mt-1 font-display text-2xl uppercase">FF-Floor EPS 100S</h2>
      <figure className="mt-4">
        <img src={ffFloorInstall.url} width={1000} height={203} loading="lazy" className="w-full rounded-sm border-2 border-border bg-white object-contain"
          alt={tr({ et: "FF-Floor paigaldusjärjestus: aluseks paigaldatud plaadid, sarrusvõrk ja selle peale valatud betoon", en: "FF-Floor installation sequence: boards laid as the base, reinforcement mesh and the concrete poured over them", ru: "Последовательность монтажа FF-Floor: уложенные плиты, арматурная сетка и залитый поверх бетон", lv: "FF-Floor montāžas secība: pamatnē ieklātās plātnes, armatūras sietrs un virsbetona lejietums" })} />
        <figcaption className="mt-2 text-sm text-muted-foreground">{tr({ et: "Paigaldusjärjestus · finnfoam.ee", en: "Installation sequence · finnfoam.ee", ru: "Последовательность монтажа · finnfoam.ee", lv: "Montāžas secība · finnfoam.ee" })}</figcaption>
      </figure>
      <p className="mt-4 text-sm leading-relaxed">{productIntro("ff-floor-eps-100s", lang)}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <a href="https://finnfoam.ee/tooted/ff-floor/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center rounded-sm border-2 border-border px-3 py-2 text-xs font-semibold hover:border-accent">{tr({ et: "Loe finnfoam.ee lehel", en: "Read on finnfoam.ee", ru: "Подробнее на finnfoam.ee", lv: "Lasīt finnfoam.ee" })} ↗</a>
      </div>
    </article>
  </div></section>;
}
