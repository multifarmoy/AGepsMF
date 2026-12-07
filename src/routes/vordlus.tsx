import { createFileRoute, Link } from "@tanstack/react-router";
import { useWebMCP } from "use-webmcp-tool";
import { runWebMCPTool } from "@/lib/webmcp-telemetry";
import { useEffect, useState, type ReactNode } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { PageHero } from "@/components/PageHero";
import { WallSection, wallInput } from "@/components/WallSection";
import { NoCopy } from "@/components/NoCopy";
import { BRAND_SHARE_META } from "@/lib/share-image";
import { useT, useTr } from "@/lib/i18n";
import { productCatalogue } from "@/content/product-specs";
import { getSpotPrice } from "@/lib/electricity-price.functions";
import { REFERENCE_U, tempShare, VAT_EE } from "@/lib/thermal/display";
import { compareBoardsFn, wallSectionFn } from "@/lib/thermal/thermal.functions";
import { useCompare } from "@/lib/thermal/use-thermal";
import { COMPARE_DEFAULTS as DEFAULTS, isPerimeter, nearest, parsePicks, PLINTH_H, startColumns } from "@/lib/compare-link";
import type { CompareInput, ThermalFigures } from "@/lib/thermal/types";

export const Route = createFileRoute("/vordlus")({
  // ?p=<slug> adds one board (product pages); ?b=<slug>:<mm>,<slug>:<mm> opens a ready comparison (guides).
  validateSearch: (search: Record<string, unknown>): { p?: string; b?: string } => {
    const picks = parsePicks(search.b);
    return {
      p: typeof search.p === "string" && productCatalogue.some((x) => x.slug === search.p) ? search.p : undefined,
      ...(picks ? { b: picks.map((x) => `${x.slug}:${x.mm}`).join(",") } : {}),
    };
  },
  loaderDeps: ({ search }) => ({ b: search.b }),
  // First paint uses server figures for the starting comparison; later edits re-ask the server.
  loader: async ({ deps }) => {
    const start = startColumns(parsePicks(deps.b));
    const startZone = start.cols.slice(0, start.n).every(isPerimeter) ? "plinth" : "wall";
    const compareIn = compareInput(23, -5, 10, 7, startZone === "plinth" ? PLINTH_H : 2.5, start.cols, start.thk, start.n, startZone);
    const wallIn = wallInput(23, -5, "sil250", [{ id: "", mm: 100 }, { id: start.cols[0], mm: start.thk[0] }]);
    const [spot, compare, wall] = await Promise.all([
      getSpotPrice().catch(() => null),
      compareBoardsFn({ data: compareIn }).catch(() => null),
      wallSectionFn({ data: wallIn }).catch(() => null),
    ]);
    return { spot, compare: compare && { input: compareIn, result: compare }, wall: wall && { input: wallIn, result: wall } };
  },
  head: () => ({
    meta: [
      { title: "Võrdle EPS soojustusplaate — Estplast" },
      { name: "description", content: "Vali 2–4 Estplasti EPS plaati ja võrdle λD, survetugevust, mõõte, soojuskadu ja küttevajadust. Seina läbilõige näitab temperatuuri." },
      { property: "og:title", content: "Võrdle EPS soojustusplaate — Estplast" },
      { property: "og:description", content: "EPS plaatide võrdlus, küttevajadus ja seina soojuskao arvutus EN ISO 6946 järgi." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }, ...BRAND_SHARE_META,
    ],
  }),
  component: ComparePage,
});

const FALLBACK_PRICE = 0.15;
const STORE = "estplast-compare";
const byId = (id: string) => productCatalogue.find((p) => p.slug === id)!;
const valid = (id: unknown): id is string => typeof id === "string" && productCatalogue.some((p) => p.slug === id);
const PENDING: ThermalFigures = { U: NaN, Tsi: NaN, w: NaN, kw: NaN, d30: NaN, m4: NaN };
function compareInput(inside: number, outside: number, length: number, width: number, height: number, cols: string[], thk: number[], n: number, zone: "wall" | "plinth"): CompareInput {
  return { inside, outside, length, width, height, zone, boards: cols.slice(0, n).map((slug, i) => ({ slug, mm: thk[i] })) };
}

function Num({ label, value, onChange, step = 1, placeholder }: { label: string; value: number | null; onChange: (v: number | null) => void; step?: number; placeholder?: string }) {
  return (
    <label className="flex min-w-0 flex-col gap-1 text-sm font-semibold break-words">
      {label}
      <input type="number" step={step} value={value ?? ""} placeholder={placeholder} onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
        className="h-11 w-full min-w-0 rounded-sm border-2 border-border bg-background px-3 font-bold text-foreground placeholder:font-normal placeholder:text-muted-foreground" />
    </label>
  );
}

function ComparePage() {
  const tr = useTr();
  const { dictLang } = useT();
  const { p: added, b: linked } = Route.useSearch();
  const start = startColumns(parsePicks(linked));
  const { spot, compare, wall } = Route.useLoaderData();
  const loc = dictLang === "ru" ? "ru-RU" : dictLang === "en" ? "en-GB" : "et-EE";
  const f = (v: number, d = 1) => (Number.isFinite(v) ? v.toLocaleString(loc, { minimumFractionDigits: d, maximumFractionDigits: d }) : "…");

  const [n, setN] = useState(start.n);
  const [cols, setCols] = useState(() => (added && !linked ? [added, ...DEFAULTS.filter((d) => d !== added)].slice(0, 4) : start.cols));
  const [thk, setThk] = useState<number[]>(() => (added && !linked ? cols.map((id) => nearest(byId(id).thicknesses, 100)) : start.thk));
  const [ti, setTi] = useState(23), [te, setTe] = useState(-5);
  const [L, setL] = useState(10), [W, setW] = useState(7), [H, setH] = useState(2.5);
  const [plinthH, setPlinthH] = useState(PLINTH_H);
  const [zoneChoice, setZone] = useState<"wall" | "plinth" | null>(null);
  const [price, setPrice] = useState<number | null>(null);
  const [ready, setReady] = useState(false);

  // Restore the visitor's own comparison and add the product they came from ("Add to comparison").
  useEffect(() => {
    // A comparison opened from a guide link wins over the visitor's saved one.
    if (linked) { setReady(true); return; }
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) ?? "null") as { cols?: unknown[]; n?: number } | null;
      let c = saved?.cols?.filter(valid) ?? [];
      let k = saved?.n && saved.n >= 2 && saved.n <= 4 ? saved.n : 2;
      if (c.length === 4) {
        if (added && !c.slice(0, k).includes(added)) {
          if (k < 4) { c = [...c.slice(0, k).filter((x) => x !== added), added, ...c.slice(k).filter((x) => x !== added)].slice(0, 4); k += 1; }
          else c = [...c.slice(0, 3), added];
        }
        setCols(c); setThk(c.map((id) => nearest(byId(id).thicknesses, 100))); setN(k);
      }
    } catch { /* ignore broken storage */ }
    setReady(true);
  }, [added, linked]);
  useEffect(() => { if (ready) localStorage.setItem(STORE, JSON.stringify({ cols, n })); }, [cols, n, ready]);

  const spotWithVat = spot ? spot.avgEurKWh * (1 + VAT_EE) : null;
  const P = price ?? spotWithVat ?? FALLBACK_PRICE;
  const shown = cols.slice(0, n);
  // Only perimeter boards chosen → the example is a plinth strip unless the visitor picks the whole wall.
  const zone = zoneChoice ?? (shown.every(isPerimeter) ? "plinth" : "wall");
  const { data: res } = useCompare(compareInput(ti, te, L, W, zone === "plinth" ? plinthH : H, cols, thk, n, zone), compare);
  const area = res?.area ?? NaN;
  // While a changed product is being recalculated its column shows "…" instead of another board's figures.
  const rows = shown.map((id, i) => ({ p: byId(id), ...(res?.rows[i]?.slug === id ? res.rows[i] : PENDING) }));
  const ref = res?.reference ?? PENDING;
  // Benchmark column: the best-performing Estplast board for this surface, worked out on the server.
  const B = res?.benchmark;
  const bp = B ? byId(B.slug) : null;

  const pick = (i: number, id: string) => {
    setCols((c) => c.map((x, j) => (j === i ? id : x)));
    setThk((t) => t.map((x, j) => (j === i ? nearest(byId(id).thicknesses, x) : x)));
  };

  // Browser-agent tools: read the comparison on screen, or choose which boards it shows.
  useWebMCP({
    name: "read_board_comparison",
    description: "Read the EPS board comparison currently shown: each board's thickness, U-value, 4-month heat loss and cost, plus the recommended board.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true },
    execute: () => runWebMCPTool("read_board_comparison", () => {
      if (!res) return "The comparison is still being calculated; try again in a moment.";
      const line = (name: string, mm: number, x: { U: number; m4: number }) => `${name} ${mm} mm: U ${f(x.U, 3)} W/m²K, 4 months ${f(x.m4, 0)} kWh ≈ ${f(x.m4 * P, 0)} € (electric heating)`;
      return [
        `${zone === "plinth" ? "Plinth" : "Wall"} ${f(area, 0)} m², inside ${ti} °C, outside ${te} °C, ${f(P, 3)} €/kWh.`,
        ...rows.map((r, i) => line(r.p.name, thk[i], r)),
        ...(B && bp ? [`Recommended: ${line(bp.name, B.mm, B)}`] : []),
      ].join("\n");
    }),
  });
  useWebMCP({
    name: "set_compared_boards",
    description: "Show 2–4 Estplast EPS boards side by side on this page. Each board is a product slug with an optional thickness in mm that the board is made in.",
    inputSchema: {
      type: "object",
      properties: {
        boards: {
          type: "array", minItems: 2, maxItems: 4, description: "Boards to compare, left to right.",
          items: { type: "object", properties: { slug: { type: "string", enum: productCatalogue.map((p) => p.slug), description: "Product slug." }, mm: { type: "number", description: "Thickness in mm; leave out to keep the nearest to the current one." } }, required: ["slug"], additionalProperties: false },
        },
      },
      required: ["boards"], additionalProperties: false,
    },
    execute: ({ boards }: { boards: { slug: string; mm?: number }[] }) => runWebMCPTool("set_compared_boards", () => {
      if (!Array.isArray(boards) || boards.length < 2 || boards.length > 4) throw new Error("Give 2–4 boards.");
      const picked = boards.map((b, i) => {
        const p = productCatalogue.find((x) => x.slug === b?.slug);
        if (!p) throw new Error(`Unknown product slug "${String(b?.slug)}"; see the product list on this page.`);
        if (b.mm !== undefined && !p.thicknesses.includes(b.mm)) throw new Error(`${p.name} is made in ${p.thicknesses.join(", ")} mm.`);
        return { slug: p.slug, mm: b.mm ?? nearest(p.thicknesses, thk[i] ?? 100) };
      });
      const rest = cols.filter((c) => !picked.some((x) => x.slug === c));
      setCols([...picked.map((x) => x.slug), ...rest].slice(0, 4));
      setThk([...picked.map((x) => x.mm), ...rest.map((c) => nearest(byId(c).thicknesses, 100))].slice(0, 4));
      setN(picked.length);
      return `Now comparing ${picked.map((x) => `${byId(x.slug).name} ${x.mm} mm`).join(", ")}.`;
    }),
  });

  const uninsulated = tr({ et: "isoleerimata", en: "uninsulated", ru: "без утепления" });
  const Row = ({ k, cells, refCell }: { k: string; cells: ReactNode[]; refCell?: string }) => (
    <tr className="border-b border-border"><th scope="row" className="sticky left-0 bg-card px-3 py-2 text-left font-semibold">{k}</th>
      {cells.map((c, i) => <td key={i} className="px-3 py-2 tabular-nums"><div className="font-semibold">{c}</div>{refCell && <div className="text-xs text-muted-foreground">{uninsulated}: {refCell}</div>}</td>)}
    </tr>
  );
  const Sec = ({ k }: { k: string }) => (
    <tr><th colSpan={n + 1} className="bg-muted px-3 py-2 text-left text-xs font-bold uppercase tracking-widest text-muted-foreground">{k}</th></tr>
  );
  const TsiCell = ({ v }: { v: number }) => {
    const pos = Number.isFinite(v) ? tempShare(v, ti, ti - 8) * 100 : 0; // bar spans the 8 °C below room temperature
    return (
      <div className="min-w-32">
        <span>{f(v)} °C</span>
        <div className="relative mt-1 h-2 rounded-full bg-gradient-to-r from-thermal-cold via-thermal-mid to-thermal-warm" aria-hidden="true">
          <span className="absolute -top-1 h-4 w-1 rounded-sm bg-foreground" style={{ left: `calc(${pos}% - 2px)` }} />
        </div>
      </div>
    );
  };
  const dateFmt = (s: string) => new Date(s).toLocaleDateString(loc);

  return (
    <SiteLayout>
      <PageHero variant="plain" size="compact" eyebrow={tr({ et: "Tööriistad", en: "Tools", ru: "Инструменты", lv: "Rīki" })}
        title={tr({ et: "Võrdle EPS plaate", en: "Compare EPS boards", ru: "Сравнение плит EPS", lv: "Salīdzini EPS plāksnes" })}
        lede={tr({ et: "Vali 2–4 toodet ja võrdle soojapidavust, tugevust, mõõte ja küttevajadust. Arvutusnäide näitab, mida λ seinas tähendab.", en: "Pick 2–4 boards and compare insulation, strength, sizes and heating need. The example shows what λ means in a wall.", ru: "Выберите 2–4 плиты и сравните теплопроводность, прочность, размеры и потребность в отоплении. Пример показывает, что значит λ в стене." })} />
      <NoCopy className="mx-auto max-w-6xl space-y-12 px-4 py-10">
        <section className="space-y-3 rounded-sm border-2 border-border bg-card p-4">
          <div className="grid grid-cols-3 gap-3">
            <Num label={tr({ et: "Maja pikkus, m", en: "House length, m", ru: "Длина дома, м" })} value={L} onChange={(v) => setL(v ?? 0)} step={0.5} />
            <Num label={tr({ et: "Maja laius, m", en: "House width, m", ru: "Ширина дома, м" })} value={W} onChange={(v) => setW(v ?? 0)} step={0.5} />
            {zone === "plinth"
              ? <Num label={tr({ et: "Sokli kõrgus, m", en: "Plinth height, m", ru: "Высота цоколя, м" })} value={plinthH} onChange={(v) => setPlinthH(v ?? 0)} step={0.1} />
              : <Num label={tr({ et: "Seina kõrgus, m", en: "Wall height, m", ru: "Высота стены, м" })} value={H} onChange={(v) => setH(v ?? 0)} step={0.1} />}
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Num label={tr({ et: "Sisetemp, °C", en: "Inside, °C", ru: "Внутри, °C" })} value={ti} onChange={(v) => setTi(v ?? 23)} />
            <Num label={tr({ et: "Välistemp, °C", en: "Outside, °C", ru: "Снаружи, °C" })} value={te} onChange={(v) => setTe(v ?? -5)} />
            <Num label={tr({ et: "Elekter, €/kWh", en: "Electricity, €/kWh", ru: "Электричество, €/кВт·ч" })} value={price} onChange={setPrice} step={0.01} placeholder={f(spotWithVat ?? FALLBACK_PRICE, 3)} />
          </div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label={tr({ et: "Mida soojustad", en: "What you insulate", ru: "Что утепляете" })}>
            <span className="text-sm font-semibold">{tr({ et: "Soojustad:", en: "Insulating:", ru: "Утепляете:" })}</span>
            {([["wall", tr({ et: "Seina", en: "Wall", ru: "Стену" })], ["plinth", tr({ et: "Soklit / vundamenti", en: "Plinth / foundation", ru: "Цоколь / фундамент" })]] as const).map(([z, label]) => (
              <button key={z} type="button" onClick={() => setZone(z)} aria-pressed={zone === z}
                className={`h-10 rounded-sm border-2 px-3 text-sm font-bold ${zone === z ? "border-accent bg-accent text-accent-foreground" : "border-border bg-card hover:bg-muted"}`}>{label}</button>
            ))}
            {zone === "plinth" && <span className="text-xs text-muted-foreground">{tr({ et: "Sokkel on tavaliselt 0,5–1 m kõrge; maasse jääva osa tegelik soojuskadu on väiksem, sest pinnas on soojem kui välisõhk.", en: "A plinth is usually 0.5–1 m high; the part below ground loses less than shown, because soil is warmer than outside air.", ru: "Цоколь обычно высотой 0,5–1 м; часть ниже уровня земли теряет меньше тепла, чем показано, так как грунт теплее наружного воздуха." })}</span>}
          </div>
          <p className="text-xs text-muted-foreground">
            {spot
              ? tr({
                  et: `Vaikimisi Eesti börsihind (Nord Pool, Elering) ${dateFmt(spot.from)}–${dateFmt(spot.to)} keskmine ${f(spot.avgEurKWh, 3)} €/kWh + käibemaks 24% = ${f(spotWithVat!, 3)} €/kWh. Võrgutasu ja müüja marginaal lisanduvad — sisesta oma lepingu hind, kui tead.`,
                  en: `Default is the Estonian exchange price (Nord Pool via Elering), ${dateFmt(spot.from)}–${dateFmt(spot.to)} average ${f(spot.avgEurKWh, 3)} €/kWh + 24% VAT = ${f(spotWithVat!, 3)} €/kWh. Network fees and retailer margin come on top — enter your contract price if you know it.`,
                  ru: `По умолчанию — биржевая цена Эстонии (Nord Pool, Elering), среднее за ${dateFmt(spot.from)}–${dateFmt(spot.to)} ${f(spot.avgEurKWh, 3)} €/кВт·ч + НДС 24% = ${f(spotWithVat!, 3)} €/кВт·ч. Сетевой тариф и наценка продавца добавляются — введите цену по своему договору.`,
                })
              : tr({ et: `Börsihinda ei õnnestunud laadida; kasutame ${f(FALLBACK_PRICE, 2)} €/kWh. Sisesta oma lepingu hind.`, en: `Exchange price could not be loaded; using ${f(FALLBACK_PRICE, 2)} €/kWh. Enter your contract price.`, ru: `Не удалось загрузить биржевую цену; используем ${f(FALLBACK_PRICE, 2)} €/кВт·ч. Введите цену по договору.` })}
          </p>
        </section>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label={tr({ et: "Mitut toodet võrrelda", en: "How many products to compare", ru: "Сколько продуктов сравнить" })}>
            <span className="text-sm font-semibold">{tr({ et: "Võrdle korraga:", en: "Compare at once:", ru: "Сравнить сразу:" })}</span>
            {[2, 3, 4].map((k) => (
              <button key={k} type="button" onClick={() => setN(k)} aria-pressed={n === k}
                className={`h-10 min-w-12 rounded-sm border-2 px-3 font-bold ${n === k ? "border-accent bg-accent text-accent-foreground" : "border-border bg-card hover:bg-muted"}`}>{k}</button>
            ))}
          </div>
          <Verdict rows={rows} thk={thk.slice(0, n)} price={P} f={f} />
          <div className="overflow-x-auto rounded-sm border-2 border-border bg-card">
            <table className="w-full border-collapse text-sm" style={{ minWidth: 220 + n * 170 }}>
              <thead><tr className="bg-band text-band-foreground">
                <th className="sticky left-0 bg-band px-3 py-3 text-left">{tr({ et: "Toode", en: "Product", ru: "Продукт" })}</th>
                {shown.map((id, i) => (
                  <th key={i} className="px-3 py-3 text-left">
                    <select value={id} onChange={(e) => pick(i, e.target.value)} aria-label={tr({ et: `Toode ${i + 1}`, en: `Product ${i + 1}`, ru: `Продукт ${i + 1}` })} className="w-full rounded-sm border border-border bg-background px-2 py-1.5 font-bold text-foreground">
                      {productCatalogue.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
                    </select>
                  </th>))}
              </tr></thead>
              <tbody>
                <Sec k={tr({ et: "Omadused", en: "Properties", ru: "Свойства" })} />
                <Row k={tr({ et: "Soojusjuhtivus λD", en: "Thermal conductivity λD", ru: "Теплопроводность λD" })} cells={rows.map((r) => `${f(r.p.lambda, 3)} W/mK`)} />
                <Row k={tr({ et: "Survetugevus 10% deformatsioonil", en: "Compressive strength at 10%", ru: "Прочность на сжатие при 10%" })} cells={rows.map((r) => `${r.p.compression} kPa`)} />
                <Row k={tr({ et: "Plaadi mõõt", en: "Board size", ru: "Размер плиты" })} cells={rows.map((r) => `${r.p.dimensions} mm`)} />
                <Row k={tr({ et: "Paksused", en: "Thicknesses", ru: "Толщины" })} cells={rows.map((r) => `${r.p.thicknesses.join(" / ")} mm`)} />
                <Sec k={zone === "plinth"
                  ? tr({ et: `Näide: sokkel ${f(area, 0)} m² (${f(2 * (L + W), 0)} m × ${f(plinthH, 1)} m), sees ${ti} °C, väljas ${te} °C`, en: `Example: plinth ${f(area, 0)} m² (${f(2 * (L + W), 0)} m × ${f(plinthH, 1)} m), inside ${ti} °C, outside ${te} °C`, ru: `Пример: цоколь ${f(area, 0)} м² (${f(2 * (L + W), 0)} м × ${f(plinthH, 1)} м), внутри ${ti} °C, снаружи ${te} °C` })
                  : tr({ et: `Näide: sein ${f(area, 0)} m², sees ${ti} °C, väljas ${te} °C`, en: `Example: wall ${f(area, 0)} m², inside ${ti} °C, outside ${te} °C`, ru: `Пример: стена ${f(area, 0)} м², внутри ${ti} °C, снаружи ${te} °C` })} />
                <tr className="border-b border-border"><th scope="row" className="sticky left-0 bg-card px-3 py-2 text-left font-semibold">{tr({ et: "Paksus", en: "Thickness", ru: "Толщина" })}</th>
                  {rows.map((r, i) => <td key={i} className="px-3 py-2"><select value={thk[i]} onChange={(e) => setThk((t) => t.map((x, j) => (j === i ? +e.target.value : x)))} className="rounded-sm border border-border bg-background px-2 py-1 text-foreground">{r.p.thicknesses.map((v) => <option key={v} value={v}>{v} mm</option>)}</select></td>)}
                </tr>
                <Row k={tr({ et: "U-väärtus", en: "U-value", ru: "U-значение" })} cells={rows.map((r) => `${f(r.U, 3)} W/m²K`)} refCell={`${f(ref.U, 3)} W/m²K`} />
                <Row k={tr({ et: "Siseseina pinnatemperatuur Tsi", en: "Inner surface temperature Tsi", ru: "Темп. внутренней поверхности Tsi" })} cells={rows.map((r, i) => <TsiCell key={i} v={r.Tsi} />)} refCell={`${f(ref.Tsi)} °C`} />
                <Row k={tr({ et: "Soojuskadu 1 tunnis (kWh)", en: "Heat loss per hour (kWh)", ru: "Теплопотери за 1 час (кВт·ч)" })} cells={rows.map((r) => `${f(r.w / 1000, 2)} kWh`)} refCell={`${f(ref.w / 1000, 2)} kWh`} />
                <Row k={tr({ et: `Küttevajadus +${ti} °C hoidmiseks (kW, pidevalt)`, en: `Heating power to hold +${ti} °C (kW, continuous)`, ru: `Мощность отопления для +${ti} °C (кВт, постоянно)` })} cells={rows.map((r) => `${f(r.kw, 2)} kW`)} refCell={`${f(ref.kw, 2)} kW`} />
                <Row k={tr({ et: "Soojuskadu 30 p (kWh)", en: "Heat loss, 30 days (kWh)", ru: "Теплопотери за 30 дней (кВт·ч)" })} cells={rows.map((r) => `${f(r.d30, 0)} kWh`)} refCell={`${f(ref.d30, 0)} kWh`} />
                <Row k={tr({ et: "Soojuskadu 4 kuud (kWh)", en: "Heat loss, 4 months (kWh)", ru: "Теплопотери за 4 месяца (кВт·ч)" })} cells={rows.map((r) => `${f(r.m4, 0)} kWh`)} refCell={`${f(ref.m4, 0)} kWh`} />
                <Row k={tr({ et: "Kulu 30 päeva", en: "Cost, 30 days", ru: "Стоимость за 30 дней" })} cells={rows.map((r) => `${f(r.d30 * P, 0)} €`)} refCell={`${f(ref.d30 * P, 0)} €`} />
                <Row k={tr({ et: "Kulu 4 kuud", en: "Cost, 4 months", ru: "Стоимость за 4 месяца" })} cells={rows.map((r) => `${f(r.m4 * P, 0)} €`)} refCell={`${f(ref.m4 * P, 0)} €`} />
              </tbody>
            </table>
          </div>
          {bp && <div className="border-t border-border pt-3 text-sm leading-relaxed text-muted-foreground">
            <p>{zone === "plinth"
              ? tr({ et: `Meie soovitus soklile: ${bp.name} — ${bp.compression} kPa, λD ${f(bp.lambda, 3)} W/mK.`, en: `Our plinth recommendation: ${bp.name} — ${bp.compression} kPa, λD ${f(bp.lambda, 3)} W/mK.`, ru: `Наш выбор для цоколя: ${bp.name} — ${bp.compression} кПа, λD ${f(bp.lambda, 3)} Вт/м·К.`, lv: `Mūsu ieteikums cokolam: ${bp.name} — ${bp.compression} kPa, λD ${f(bp.lambda, 3)} W/mK.` })
              : tr({ et: `Meie soovitus välisseinale: ${bp.name} — λD ${f(bp.lambda, 3)} W/mK, sama soojapidavus õhema kihiga.`, en: `Our wall recommendation: ${bp.name} — λD ${f(bp.lambda, 3)} W/mK, equal insulation in a thinner layer.`, ru: `Наш выбор для стены: ${bp.name} — λD ${f(bp.lambda, 3)} Вт/м·К, та же теплоизоляция при меньшей толщине.`, lv: `Mūsu ieteikums sienai: ${bp.name} — λD ${f(bp.lambda, 3)} W/mK, tā pati siltumizolācija plānākā slānī.` })}</p>
            <p>{tr({ et: "Hinda ei arvestata; küsi pakkumist sobiva lahenduse jaoks.", en: "Price is not included; request a quote for your project.", ru: "Цена не учтена; запросите предложение для вашего проекта.", lv: "Cena nav iekļauta; pieprasiet piedāvājumu savam projektam." })}</p>
          </div>}
        </div>
        <p className="text-sm text-muted-foreground">{tr({ et: `Hinnanguline, ainult soojustuskiht ja püsiv välistemperatuur (EN ISO 6946, Rsi 0,13 + Rse 0,04). Isoleerimata sein U ${f(REFERENCE_U, 1)} W/m²K on eeldus. Kulu: ${f(P, 3)} €/kWh, otsene elektriküte. Tulemus ei asenda projekteerija arvutust.`, en: `Estimate, insulation layer only at a constant outside temperature (EN ISO 6946, Rsi 0.13 + Rse 0.04). Uninsulated U ${f(REFERENCE_U, 1)} W/m²K is an assumption. Cost: ${f(P, 3)} €/kWh, direct electric heating. Not a substitute for a designer's calculation.`, ru: `Оценка, только слой утеплителя при постоянной наружной температуре (EN ISO 6946, Rsi 0,13 + Rse 0,04). U ${f(REFERENCE_U, 1)} Вт/м²K без утепления — допущение. Стоимость: ${f(P, 3)} €/кВт·ч, прямое электроотопление. Не заменяет расчёт проектировщика.` })}</p>

        <WallSection ti={ti} te={te} initial={["", cols[0]]} seed={wall} />
        <p className="flex flex-wrap gap-x-6 gap-y-2">
          <Link to="/kalkulaator" search={{ material: undefined }} className="font-bold text-accent underline">{tr({ et: "Kogu maja arvutus → kalkulaator", en: "Whole-house estimate → calculator", ru: "Расчёт всего дома → калькулятор" })}</Link>
          <Link to="/kasulikku/$slug" params={{ slug: "fassaadi-eps-valik" }} className="font-bold text-accent underline">{tr({ et: "Juhend: valge või Silver EPS?", en: "Guide: white or Silver EPS?", ru: "Руководство: белый или Silver EPS?" })}</Link>
          <Link to="/kasulikku/$slug" params={{ slug: "eps-ja-xps-koormus-ja-soojustusnaitajad" }} className="font-bold text-accent underline">{tr({ et: "EPS ja XPS: koormus ja soojustusnäitajad", en: "EPS and XPS: load and insulation values", ru: "EPS и XPS: нагрузка и теплоизоляция" })}</Link>
        </p>
      </NoCopy>
    </SiteLayout>
  );
}

type VerdictRow = { p: { slug: string; name: string; lambda: number; compression: number }; U: number; m4: number };
/** Compact summary of only the visitor's picks; our recommendation stays below the table. */
function Verdict({ rows, thk, price, f }: { rows: VerdictRow[]; thk: number[]; price: number; f: (v: number, d?: number) => string }) {
  const tr = useTr();
  const order = rows.map((r, i) => ({ ...r, mm: thk[i] ?? 100 })).sort((a, b) => a.m4 - b.m4);
  const best = order[0], worst = order[order.length - 1];
  if (!best || !worst || rows.some((r) => !Number.isFinite(r.m4) || !Number.isFinite(r.U))) {
    return <p className="text-sm text-muted-foreground" aria-live="polite">{tr({ et: "Arvutan kokkuvõtet…", en: "Working out the summary…", ru: "Считаем итог…", lv: "Aprēķina kopsavilkumu…" })}</p>;
  }
  const kwh = worst.m4 - best.m4;
  return <div className="border-l-2 border-accent pl-3 text-sm leading-relaxed" aria-live="polite">
    <p className="font-bold">{kwh < 0.5
      ? tr({ et: "Sinu valitud plaadid hoiavad sooja ühtemoodi.", en: "Your selected boards insulate equally well.", ru: "Выбранные плиты держат тепло одинаково.", lv: "Izvēlētās plāksnes izolē vienlīdz labi." })
      : tr({ et: `Sinu valikutest soojem: ${best.p.name} ${best.mm} mm.`, en: `Warmest of your picks: ${best.p.name} ${best.mm} mm.`, ru: `Самый тёплый из выбранных: ${best.p.name} ${best.mm} мм.`, lv: `Siltākā no izvēlētajām: ${best.p.name} ${best.mm} mm.` })}</p>
    <p className="text-muted-foreground">{kwh < 0.5
      ? tr({ et: "Vali tugevuse, mõõdu ja hinna järgi.", en: "Choose by strength, size and price.", ru: "Выбирайте по прочности, размеру и цене.", lv: "Izvēlieties pēc stiprības, izmēra un cenas." })
      : tr({ et: `Võrreldes ${worst.p.name} ${worst.mm} mm-ga: 4 kuuga ${f(kwh, 0)} kWh vähem soojuskadu, elektrikütte puhul umbes ${f(kwh * price, 0)} € säästu.`, en: `Against ${worst.p.name} ${worst.mm} mm: ${f(kwh, 0)} kWh less heat loss over 4 months, about ${f(kwh * price, 0)} € saved with electric heating.`, ru: `По сравнению с ${worst.p.name} ${worst.mm} мм: за 4 месяца на ${f(kwh, 0)} кВт·ч меньше теплопотерь, экономия около ${f(kwh * price, 0)} € при электроотоплении.`, lv: `Salīdzinot ar ${worst.p.name} ${worst.mm} mm: par ${f(kwh, 0)} kWh mazāki siltuma zudumi 4 mēnešos, ap ${f(kwh * price, 0)} € ietaupījums ar elektrisko apkuri.` })}</p>
  </div>;
}
