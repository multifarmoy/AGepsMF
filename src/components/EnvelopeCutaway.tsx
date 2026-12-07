import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useTr, type Tri } from "@/lib/i18n";
import { ArrowRight } from "lucide-react";

type Layer = { name: Tri; mm: number; tone: string; eps?: boolean; product?: string };
type Assembly = { id: string; label: Tri; material: string; slug: string; layers: Layer[] };

const L = (et: string, en: string, ru: string, lv: string): Tri => ({ et, en, ru, lv });
const ASSEMBLIES: Assembly[] = [
  { id: "slab", slug: "plaatvundament", material: "eps100", label: L("Plaatvundament", "Slab foundation", "Плитный фундамент", "Plātnes pamats"), layers: [
    { name: L("Raudbetoonplaat", "Reinforced concrete slab", "Железобетонная плита", "Dzelzsbetona plātne"), mm: 100, tone: "bg-muted-foreground/60" },
    { name: L("EPS 100, üks kiht", "EPS 100, single layer", "EPS 100, один слой", "EPS 100, viens slānis"), mm: 200, tone: "bg-background", eps: true, product: "eps-100" },
    { name: L("Tihendatud killustik", "Compacted crushed stone", "Уплотнённый щебень", "Blīvēta šķembu kārta"), mm: 150, tone: "bg-muted" },
  ] },
  { id: "facade", slug: "fassaadid", material: "epsSilver", label: L("Fassaad", "Facade", "Фасад", "Fasāde"), layers: [
    { name: L("Õhuke krohvisüsteem", "Thin render system", "Тонкий штукатурный слой", "Plāna apmetuma sistēma"), mm: 10, tone: "bg-secondary" },
    { name: L("EPS 60 Silver Fassaad, üks kiht", "EPS 60 Silver Fassaad, single layer", "EPS 60 Silver Fassaad, один слой", "EPS 60 Silver Fassaad, viens slānis"), mm: 200, tone: "bg-foreground/70", eps: true, product: "eps-60-silver-fassaad" },
    { name: L("Kandev müüritis", "Load-bearing masonry", "Несущая кладка", "Nesošais mūris"), mm: 200, tone: "bg-muted-foreground/60" },
  ] },
  { id: "roof", slug: "katused", material: "eps100", label: L("Lamekatus", "Flat roof", "Плоская кровля", "Plakanais jumts"), layers: [
    { name: L("Rullmaterjal", "Roofing membrane", "Рулонная кровля", "Ruļļu segums"), mm: 10, tone: "bg-foreground" },
    { name: L("EPS 100, üks kiht", "EPS 100, single layer", "EPS 100, один слой", "EPS 100, viens slānis"), mm: 200, tone: "bg-background", eps: true, product: "eps-100" },
    { name: L("Aurutõke", "Vapour barrier", "Пароизоляция", "Tvaika barjera"), mm: 5, tone: "bg-accent" },
    { name: L("Raudbetoon-õõnespaneel", "Hollow-core concrete slab", "Пустотная ж/б плита", "Dobjā betona panelis"), mm: 220, tone: "bg-muted-foreground/60" },
  ] },
];

/** CSS-3D exploded build-up; layer thicknesses are illustrative. Links into the building calculator BOM. */
export function EnvelopeCutaway({ initial = "facade", compact = false }: { initial?: string; compact?: boolean }) {
  const tr = useTr();
  const [id, setId] = useState(initial);
  const [gap, setGap] = useState(40);
  const [active, setActive] = useState<number | null>(null);
  const a = ASSEMBLIES.find((x) => x.id === id) ?? ASSEMBLIES[0];
  return <section aria-labelledby="cutaway-h" className="border-t-2 border-border"><div className={`container-editorial ${compact ? "py-6 md:py-8" : "py-10 md:py-14"}`}>
    <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">3D</p>
    <h2 id="cutaway-h" className={`font-display uppercase ${compact ? "text-2xl md:text-3xl" : "text-3xl md:text-4xl"}`}>{tr(L("Konstruktsioon kihtidena", "Construction layer by layer", "Конструкция по слоям", "Konstrukcija pa slāņiem"))}</h2>
    <div role="tablist" className={`${compact ? "mt-4" : "mt-5"} flex flex-wrap gap-2`}>{ASSEMBLIES.map((x) => <button key={x.id} role="tab" aria-selected={x.id === id} onClick={() => { setId(x.id); setActive(null); }} className={`rounded-sm border-2 font-bold ${compact ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm"} ${x.id === id ? "border-accent bg-accent text-accent-foreground" : "border-border"}`}>{tr(x.label)}</button>)}</div>
    <div className={`${compact ? "mt-4 gap-5" : "mt-6 gap-8"} grid lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]`}>
      <div className={`relative flex items-center justify-center overflow-hidden rounded-sm border-2 border-border bg-muted/40 [perspective:1200px] ${compact ? "min-h-[300px]" : "min-h-[380px]"}`}>
        <div className={`relative [transform-style:preserve-3d] [transform:rotateX(58deg)_rotateZ(-38deg)] ${compact ? "h-48 w-48" : "h-56 w-56"}`}>
          {a.layers.map((l, i) => { const z = (a.layers.length - 1 - i) * gap; const h = Math.max(6, l.mm / 6); return <button key={i} type="button" onClick={() => setActive(i)} aria-label={tr(l.name)}
            className={`absolute inset-0 border border-foreground/30 transition-transform duration-300 [transform-style:preserve-3d] ${l.tone} ${active === i ? "outline-3 outline-accent" : ""}`}
            style={{ transform: `translateZ(${z}px)` }}>
            <span aria-hidden className={`absolute bottom-0 left-0 w-full origin-bottom border border-foreground/30 ${l.tone} brightness-75 [transform:rotateX(-90deg)]`} style={{ height: h }} />
            <span aria-hidden className={`absolute right-0 top-0 h-full origin-right border border-foreground/30 ${l.tone} brightness-90 [transform:rotateY(90deg)]`} style={{ width: h }} />
          </button>; })}
        </div>
        <label className={`absolute bottom-3 left-3 right-3 flex items-center gap-3 rounded-sm bg-background/90 font-bold ${compact ? "px-2 py-1.5 text-xs" : "px-3 py-2 text-sm"}`}>
          {tr(L("Lahuta", "Explode", "Разнести", "Izvērst"))}
          <input type="range" min={0} max={70} value={gap} onChange={(e) => setGap(Number(e.target.value))} className="min-w-0 flex-1 accent-[var(--accent)]" />
        </label>
      </div>
      <div className="min-w-0">
        <ol className="divide-y divide-border border-y-2 border-border">{a.layers.map((l, i) => <li key={i}>
          <button type="button" onClick={() => setActive(i)} className={`grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 text-left ${compact ? "py-2 text-sm" : "py-3"} ${active === i ? "text-accent" : ""}`}>
            <span className={`h-5 w-5 shrink-0 border border-foreground/30 ${l.tone}`} aria-hidden />
            <span className="min-w-0 font-bold">{tr(l.name)}{l.eps && <span className="ml-2 rounded-sm bg-band px-1.5 py-0.5 text-xs text-band-foreground">EPS</span>}</span>
            <span className="font-mono text-sm">{l.mm} mm</span>
          </button>
          {active === i && l.product && <Link to="/products/$slug" params={{ slug: l.product }} className="mb-3 inline-flex items-center gap-1 text-sm font-bold underline">{tr(L("Toote andmed", "Product data", "Данные продукта", "Produkta dati"))}<ArrowRight size={14} aria-hidden /></Link>}
        </li>)}</ol>
        <p className="mt-3 text-xs text-muted-foreground">{tr(L("Kihipaksused on näitlikud; tegelik lahendus sõltub projektist.", "Layer thicknesses are illustrative; the actual build-up depends on the design.", "Толщины слоёв условные; реальное решение зависит от проекта.", "Slāņu biezumi ir ilustratīvi; faktiskais risinājums atkarīgs no projekta."))}</p>
        <div className={`${compact ? "mt-4 gap-2 text-sm" : "mt-5 gap-3"} flex flex-wrap`}>
          <Link to="/kalkulaator/hoone" search={{ material: a.material }} className={`inline-flex items-center gap-2 rounded-sm bg-band font-bold text-band-foreground ${compact ? "px-3 py-2" : "px-4 py-2.5"}`}>{tr(L("Arvuta kogused materjalide nimekirja", "Calculate quantities into the materials list", "Рассчитать количество в список материалов", "Aprēķināt daudzumu materiālu sarakstā"))}<ArrowRight size={16} aria-hidden /></Link>
          <Link to="/lahendused/$slug" params={{ slug: a.slug }} className="inline-flex items-center gap-1 px-1 py-2.5 font-bold underline">{tr(L("Vaata lahendust", "View solution", "Смотреть решение", "Skatīt risinājumu"))}</Link>
        </div>
      </div>
    </div>
  </div></section>;
}
