import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { EnvelopeCutaway } from "@/components/EnvelopeCutaway";
import { getHeroRTable } from "@/lib/hero-r.functions";
import { useTr } from "@/lib/i18n";
import { ArrowRight, Calculator, FileCheck2, PenTool, Truck } from "lucide-react";
import beads from "@/assets/v2/eps_beads_macro_v2.jpg.asset.json";
import factory from "@/assets/v2/factory_blocks_v2.jpg.asset.json";
import steam from "@/assets/v2/steam_autoclave_v2.jpg.asset.json";
import truck from "@/assets/v2/truck_loading.jpg.asset.json";

// Alternate home page mock-up; not linked from menus and not indexed.
export const Route = createFileRoute("/avaleht-v2")({
  loader: () => getHeroRTable(),
  head: () => ({ meta: [{ title: "Avaleht v2 (mockup) — Estplast" }, { name: "description", content: "Avalehe alternatiivne kujundus võrdlemiseks." }, { property: "og:title", content: "Avaleht v2 (mockup)" }, { property: "og:description", content: "Alternatiivne avaleht võrdlemiseks." }, { name: "robots", content: "noindex, nofollow" }] }),
  errorComponent: () => <p className="p-8">Viga.</p>,
  notFoundComponent: () => <p className="p-8">Ei leitud.</p>,
  component: HomeV2,
});

function HomeV2() {
  const table = Route.useLoaderData();
  const tr = useTr();
  const [pi, setPi] = useState(1);
  const [ti, setTi] = useState(4);
  const p = table[pi] ?? table[0];
  const row = p.rows[ti] ?? p.rows[0];
  const silver = p.slug.includes("silver");
  const dock = [
    { to: "/kalkulaator" as const, icon: Calculator, t: tr({ et: "Koguse kiirkalkulaator", en: "Quick quantity calculator", ru: "Быстрый расчёт количества", lv: "Ātrais daudzuma kalkulators" }) },
    { to: "/kalkulaator/hoone" as const, icon: Truck, t: tr({ et: "Hoone kalkulaator ja materjalide nimekiri", en: "Building calculator and BOM", ru: "Калькулятор здания и список материалов", lv: "Ēkas kalkulators un materiālu saraksts" }) },
    { to: "/sertifikaadid" as const, icon: FileCheck2, t: tr({ et: "DoP ja CE sertifikaadid", en: "DoP and CE certificates", ru: "DoP и сертификаты CE", lv: "DoP un CE sertifikāti" }) },
    { to: "/lahendused" as const, icon: PenTool, t: tr({ et: "Lahendused ja sõlmejoonised", en: "Solutions and CAD details", ru: "Решения и чертежи узлов", lv: "Risinājumi un mezglu rasējumi" }) },
  ];
  const story = [
    { img: factory, w: 720, h: 500, n: "01", to: "/factory" as const, k: tr({ et: "Tehas · Maardu", en: "Factory · Maardu", ru: "Завод · Маарду", lv: "Rūpnīca · Maardu" }), a: tr({ et: "Plokist", en: "From block", ru: "Из блока", lv: "No bloka" }), b: tr({ et: "plaadiks.", en: "to board.", ru: "в плиту.", lv: "līdz plātnei." }), t: tr({ et: "Plokid vormitakse ja lõigatakse mõõtu.", en: "Blocks are moulded and cut to size.", ru: "Блоки формуются и режутся в размер.", lv: "Bloki tiek formēti un sagriezti izmērā." }), c: tr({ et: "Vaata tehast", en: "See the factory", ru: "Смотреть завод", lv: "Apskatīt rūpnīcu" }) },
    { img: steam, w: 680, h: 900, n: "02", to: "/sertifikaadid" as const, k: tr({ et: "Paisutamine", en: "Expansion", ru: "Вспенивание", lv: "Izpūšana" }), a: tr({ et: "Aur. Kuumus.", en: "Steam. Heat.", ru: "Пар. Тепло.", lv: "Tvaiks. Siltums." }), b: tr({ et: "Õhk.", en: "Air.", ru: "Воздух.", lv: "Gaiss." }), t: tr({ et: "Iga plaadi λD ja survepinge on kirjas tema toimivusdeklaratsioonis.", en: "Each board's λD and compressive stress are stated in its declaration of performance.", ru: "λD и прочность на сжатие каждой плиты указаны в её декларации характеристик.", lv: "Katras plātnes λD un spiedes spriegums ir norādīts tās ekspluatācijas īpašību deklarācijā." }), c: tr({ et: "Ava DoP-id", en: "Open DoPs", ru: "Открыть DoP", lv: "Atvērt DoP" }) },
    { img: truck, w: 900, h: 1600, n: "03", to: "/resellers" as const, k: tr({ et: "Tarne", en: "Delivery", ru: "Доставка", lv: "Piegāde" }), a: tr({ et: "Laost", en: "From stock", ru: "Со склада", lv: "No noliktavas" }), b: tr({ et: "objektile.", en: "to site.", ru: "на объект.", lv: "līdz objektam." }), t: tr({ et: "Pakitud plaadid liiguvad laost edasimüüjateni ja sealt sinu objektile.", en: "Packed boards travel from our stock to resellers and on to your site.", ru: "Упакованные плиты идут со склада к дилерам и дальше на ваш объект.", lv: "Iepakotās plātnes no noliktavas nonāk pie tirgotājiem un tālāk jūsu objektā." }), c: tr({ et: "Kust osta", en: "Where to buy", ru: "Где купить", lv: "Kur iegādāties" }) },
  ];
  return <SiteLayout>
    <section className="relative isolate overflow-hidden bg-[#0b1410] text-white">
      <img src={beads.url} alt="" fetchPriority="high" width={860} height={560} className="absolute inset-y-0 right-0 -z-10 h-full w-full object-cover opacity-70 md:w-[62%] md:opacity-100" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-r from-[#0b1410] via-[#0b1410]/85 to-transparent" />
      <div className="container-editorial py-16 md:py-28">
        <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-white/80"><span className="size-2 rounded-full bg-emerald-400" />Estplast · EPS · Mockup v2</p>
        <h1 className="mt-5 max-w-2xl font-display text-6xl font-black leading-[0.9] md:text-8xl">{tr({ et: "Soojus algab", en: "Warmth starts", ru: "Тепло начинается", lv: "Siltums sākas" })}<br /><span className="font-light text-emerald-200">{tr({ et: "helmest.", en: "with a bead.", ru: "с гранулы.", lv: "ar granulu." })}</span></h1>
        <p className="mt-6 max-w-md text-lg text-white/85">{tr({ et: "Väike valge pärl, mis paisub plaadiks ja hoiab maja soojana vundamendist katuseni.", en: "A small white bead that expands into a board and keeps the house warm from foundation to roof.", ru: "Маленькая белая гранула, которая вспенивается в плиту и сохраняет тепло дома от фундамента до крыши.", lv: "Maza balta granula, kas izplešas plātnē un uztur māju siltu no pamatiem līdz jumtam." })}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/products" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-[#0b1410]">{tr({ et: "Vali plaat", en: "Choose a board", ru: "Выбрать плиту", lv: "Izvēlēties plātni" })}<ArrowRight size={16} aria-hidden /></Link>
          <Link to="/kalkulaator" search={{ material: undefined }} className="inline-flex items-center rounded-full border border-white/40 px-6 py-3 font-bold hover:bg-white/10">{tr({ et: "Ava kalkulaator", en: "Open calculator", ru: "Открыть калькулятор", lv: "Atvērt kalkulatoru" })}</Link>
        </div>
      </div>
    </section>
    <section className="bg-[#0b1410] pb-12 text-white"><div className="container-editorial grid gap-4 md:grid-cols-3">
      {story.map((x) => <Link key={x.n} to={x.to} className="group relative isolate flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-sm p-6">
        <img src={x.img.url} alt="" loading="lazy" width={x.w} height={x.h} className="absolute inset-0 -z-10 size-full object-cover transition-transform duration-500 group-hover:scale-105" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-[#0b1410] via-[#0b1410]/60 to-transparent" />
        <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-white/80"><span className="rounded-full border border-white/40 px-2 py-0.5 text-emerald-300">{x.n}</span>{x.k}</p>
        <h2 className="mt-3 font-display text-4xl font-black leading-none">{x.a}<br /><span className="font-light text-emerald-200">{x.b}</span></h2>
        <p className="mt-3 text-sm text-white/85">{x.t}</p>
        <span className="mt-4 inline-flex items-center gap-2 border-b border-white/40 pb-2 text-sm font-bold">{x.c}<ArrowRight size={14} aria-hidden /></span>
      </Link>)}
    </div></section>
    <section className="bg-band text-band-foreground"><div className="container-editorial grid gap-10 py-12 md:py-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div className="min-w-0">
        <h2 className="font-display text-4xl uppercase leading-[0.95] md:text-5xl">{tr({ et: "Kohalik ekspert soojustuses", en: "Local insulation experts", ru: "Местный эксперт по утеплению", lv: "Vietējais siltināšanas eksperts" })}</h2>
        <p className="mt-5 max-w-xl text-lg opacity-90">{tr({ et: "Paks EPS ühes kihis. Liiguta paksust ja vaata, kuidas plaadi soojustakistus kasvab.", en: "Thick EPS in a single layer. Move the thickness and watch the board's thermal resistance grow.", ru: "Толстый EPS в один слой. Меняйте толщину и смотрите, как растёт термическое сопротивление плиты.", lv: "Biezs EPS vienā slānī. Mainiet biezumu un vērojiet, kā aug plātnes siltumpretestība." })}</p>
        <div className="mt-8 grid gap-2 sm:grid-cols-2">{dock.map((d) => <Link key={d.to} to={d.to} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border border-band-foreground/30 px-4 py-3 font-bold hover:bg-band-foreground/10">
          <d.icon size={18} aria-hidden /><span className="min-w-0">{d.t}</span><ArrowRight size={16} aria-hidden /></Link>)}</div>
      </div>
      <div className="min-w-0 rounded-sm bg-background p-5 text-foreground">
        <div role="tablist" className="flex flex-wrap gap-2">{table.map((x, i) => <button key={x.slug} role="tab" aria-selected={i === pi} onClick={() => setPi(i)} className={`rounded-sm border-2 px-3 py-1 text-sm font-bold ${i === pi ? "border-accent bg-accent text-accent-foreground" : "border-border"}`}>{x.name}</button>)}</div>
        <div className="mt-5 flex h-48 items-end gap-3" aria-hidden>
          <div className="h-full w-16 shrink-0 bg-muted-foreground/50" />
          <div className="relative h-full transition-all duration-300" style={{ width: `${(row.d / 200) * 55}%`, minWidth: 8, background: silver ? "repeating-radial-gradient(circle at 30% 40%, var(--foreground) 0 1px, color-mix(in oklab, var(--foreground) 65%, var(--background)) 1px 5px)" : "repeating-radial-gradient(circle at 30% 40%, var(--muted) 0 1px, var(--background) 1px 5px)", border: "1px solid var(--border)", backgroundSize: "9px 9px" }} />
          <div className="h-full flex-1 bg-gradient-to-r from-accent/10 to-transparent" />
        </div>
        <label className="mt-4 block text-sm font-bold">{tr({ et: "Paksus", en: "Thickness", ru: "Толщина", lv: "Biezums" })}: <span className="font-mono">{row.d} mm</span>
          <input type="range" min={0} max={p.rows.length - 1} value={ti} onChange={(e) => setTi(Number(e.target.value))} className="mt-2 w-full accent-[var(--accent)]" aria-valuetext={`${row.d} mm`} /></label>
        <dl className="mt-4 grid grid-cols-3 gap-2 border-t-2 border-border pt-4 font-mono text-sm">
          <div><dt className="text-xs text-muted-foreground">λD</dt><dd className="text-lg font-bold">{p.lambda.toFixed(3)}</dd></div>
          <div><dt className="text-xs text-muted-foreground">R, m²K/W</dt><dd className="text-lg font-bold">{row.r.toFixed(2)}</dd></div>
          <div><dt className="text-xs text-muted-foreground">U, W/m²K</dt><dd className="text-lg font-bold">{row.u.toFixed(3)}</dd></div>
        </dl>
        <p className="mt-2 text-xs text-muted-foreground">{tr({ et: "Ainult soojustusplaat koos pinnatakistustega, ilma ülejäänud seinata.", en: "Insulation board only, with surface resistances, excluding the rest of the wall.", ru: "Только утеплитель с сопротивлениями поверхностей, без остальной стены.", lv: "Tikai siltumizolācijas plātne ar virsmas pretestībām, bez pārējās sienas." })}</p>
      </div>
    </div></section>
    <EnvelopeCutaway />
  </SiteLayout>;
}
