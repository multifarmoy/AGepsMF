// Self-contained: imports only React and sibling files, so it can be lifted into the standalone container.
import type { CalcLang } from "./SimpleEstimate";
import { useCallback, useEffect, useMemo, useState } from "react";
import { BuildingRenovation } from "./BuildingRenovation";
import type { BuildingLookup } from "./building";
import { QuoteForm } from "./QuoteForm";
import { ProjectReport } from "./ProjectReport";
import type { PriceLine } from "./pricing";
import type { ReportInput } from "./report";
import type { WindowEstimate } from "./windows";
import { windowShareArea } from "./geometry";
import { SIMPLE_BOARDS, SimpleEstimate, simpleFacade, ALL_WALLS, EPS_PRODUCTS, ThicknessSelect, makeTx, selectCls, sizesOf, type SimpleDims, type WallPick } from "./SimpleEstimate";
import type { SubmitQuote } from "./quote";
import type { AnalysePhoto } from "./windows";
import {
  DISCLAIMER,
  LOGISTICS,
  MATERIALS,
  PART_LABEL,
  PRESETS,
  TARGET_U,
  materialById,
  shortName,
  type Layer,
  type PartId,
} from "./data";
import { useRemote, type Calculator, type Geometry, type Quantities } from "./calc";

const PARTS: PartId[] = ["wall", "roof", "floor", "foundation"];
const fmt = (n: number, d = 1) => (Number.isFinite(n) ? n.toLocaleString("et-EE", { maximumFractionDigits: d, minimumFractionDigits: d }) : "…");
const NO_QUANTITIES: Quantities = { area: NaN, insulationM3: NaN, packs: NaN, sheets: null, trucks: NaN, truckPct: 0, warmotechM: 0, frostXpsM2: 0, byMaterial: [] };

const STATUS_TEXT: Record<"ok" | "close" | "fail", [string, string, string, string]> = {
  ok: ["Vastab võrdlusnõudele", "Meets the reference", "Соответствует требованию", "Atbilst prasībai"],
  close: ["Piiripealne", "Borderline", "На границе", "Uz robežas"],
  fail: ["Vajab lisasoojustust", "Needs more insulation", "Нужно больше утепления", "Nepieciešams vairāk siltinājuma"],
};
const PART_TX: Record<PartId, [string, string, string, string]> = {
  wall: ["Fassaad", "Facade", "Фасад", "Fasāde"],
  roof: ["Katus", "Roof", "Крыша", "Jumts"],
  floor: ["Põrand", "Floor", "Пол", "Grīda"],
  foundation: ["Vundament", "Foundation", "Фундамент", "Pamati"],
};
const PRESET_TX: Record<string, [string, string, string]> = {
  "Gaasbetoonplokk + EPS Silver 200": ["Aerated concrete block + EPS Silver 200", "Газобетонный блок + EPS Silver 200", "Gāzbetona bloks + EPS Silver 200"],
  "Kivi- või betoonsein + EPS 80 150": ["Brick or concrete wall + EPS 80 150", "Кирпичная или бетонная стена + EPS 80 150", "Ķieģeļu vai betona siena + EPS 80 150"],
  "Soojustamata puitkarkass + EPS 100": ["Uninsulated timber frame + EPS 100", "Неутеплённый деревянный каркас + EPS 100", "Nesiltināts koka karkass + EPS 100"],
  "Lamekatus 2× EPS 100 150": ["Flat roof 2× EPS 100 150", "Плоская крыша 2× EPS 100 150", "Plakanais jumts 2× EPS 100 150"],
  "Õhuke katus FF-PIR 200": ["Thin roof FF-PIR 200", "Тонкая крыша FF-PIR 200", "Plāns jumts FF-PIR 200"],
  "Põrand pinnasel EPS 120 200": ["Ground floor EPS 120 200", "Пол по грунту EPS 120 200", "Grīda uz grunts EPS 120 200"],
  "Sokkel EPS 200 Perimeeter Pluss 150": ["Plinth EPS 200 Perimeeter Pluss 150", "Цоколь EPS 200 Perimeeter Pluss 150", "Cokols EPS 200 Perimeeter Pluss 150"],
  "Sokkel XPS 150": ["Plinth XPS 150", "Цоколь XPS 150", "Cokols XPS 150"],
};
/** Snap a required thickness up to the next size the product is made in (largest when beyond the range). */
export const snapMm = (required: number, sizes: number[]) => sizes.find((mm) => mm >= required) ?? sizes[sizes.length - 1] ?? required;
const STATUS_CLASS = {
  ok: "border-primary/40 bg-primary/25 text-primary",
  close: "border-accent/50 bg-accent/25 text-foreground",
  fail: "border-foreground/40 bg-muted text-foreground",
} as const;
// A leading glyph keeps the strip reading as a status message, not a ghost button.
const STATUS_ICON = { ok: "✓", close: "!", fail: "×" } as const;

function NumField(props: { label: string; value: number; onChange: (v: number) => void; step?: number; unit?: string; min?: number; compact?: boolean }) {
  // Compact keeps a pair of U-value fields plus a button on one row without widening the column.
  return (
    <label className={`flex min-w-0 flex-col gap-1 font-semibold ${props.compact ? "w-40 shrink-0 text-xs" : "text-sm"}`}>
      {props.label}
      <span className="flex items-center gap-2">
        <input
          type="number"
          inputMode="decimal"
          min={props.min ?? 0}
          step={props.step ?? 1}
          value={Number.isFinite(props.value) ? props.value : 0}
          onChange={(e) => props.onChange(Math.max(props.min ?? 0, Number(e.target.value)))}
          className={`w-full min-w-0 rounded-sm border-2 border-border bg-background font-bold text-foreground ${props.compact ? "h-10 px-2 text-base" : "h-12 px-3 text-lg"}`}
        />
        {props.unit && <span className={`shrink-0 text-muted-foreground ${props.compact ? "text-[11px]" : ""}`}>{props.unit}</span>}
      </span>
    </label>
  );
}

export type CalculatorMode = "simple" | "pro";
/** Window openings handed to the Warmotech Optimator (outer sizes in mm). */
export type WarmotechOpening = { label: string; width: number; height: number; qty: number };
/** What the quick view hands to the building calculator page. */
export type DetailPrefill = { wall: string; material: string; windows: number | null; target: number; length: number; width: number; height: number };
const withBoard = (layers: Layer[], materialId?: string) =>
  layers.map((layer) => (materialId && materialById(layer.materialId).insulation ? { ...layer, materialId } : layer));
const wallPreset = (id?: string) => PRESETS.wall.find((p) => p.id === id) ?? PRESETS.wall[0];
const facadeOf = (d: SimpleDims, w: WallPick = ALL_WALLS) => simpleFacade(d, w);
const DEFAULT_DIMS: SimpleDims = { length: 10, width: 8, height: 5.5 };

export function EnvelopeCalculator({ calculator, lookupBuildings, submitQuote, initialMaterialId, analysePhoto, streetViewKey, initialMode = "simple", initialWall, initialWindowPct, initialTargetU, initialDims, lockMode, onOpenDetail, onOpenWarmotech, lang }: { lang?: CalcLang; calculator?: Calculator; lookupBuildings?: BuildingLookup; submitQuote?: SubmitQuote; initialMaterialId?: string; analysePhoto?: AnalysePhoto; streetViewKey?: string; initialMode?: CalculatorMode; initialWall?: string; initialWindowPct?: number; initialTargetU?: number; initialDims?: SimpleDims; lockMode?: boolean; onOpenDetail?: (prefill: DetailPrefill) => void; onOpenWarmotech?: (openings: WarmotechOpening[]) => void }) {
  const tx = makeTx(lang);
  const partL = (p: PartId) => tx(...PART_TX[p]);
  const presetL = (name: string) => { const r = PRESET_TX[name]; return r ? tx(name, r[0], r[1], r[2]) : name; };
  const [mode, setMode] = useState<CalculatorMode>(initialMode);
  // Rows the visitor removed from the active (not yet saved) material list.
  const [dropped, setDropped] = useState<string[]>([]);
  const [part, setPart] = useState<PartId>("wall");
  // Rows the user added to the project, one entry per building part; switching tabs keeps them.
  const [saved, setSaved] = useState<Partial<Record<PartId, { lines: PriceLine[]; summary: string[]; tech?: { layers: string; u: number; area: number; m3: number; packs: number; sheets: number; trucks: number } }>>>({});
  const [wallId] = useState(() => wallPreset(initialWall).id);
  const [layers, setLayers] = useState<Layer[]>(() => withBoard(wallPreset(initialWall).layers, initialMaterialId));
  const [dims, setDims] = useState<SimpleDims>(initialDims ?? DEFAULT_DIMS);
  const [wallPick, setWallPick] = useState<WallPick>(ALL_WALLS);
  // Quick view: insulated area typed by hand (m²); cleared whenever dimensions, walls or windows change.
  const [areaOverride, setAreaOverride] = useState<number | null>(null);
  // Window share of the facade (%); null = windows given by count × size (or a known opening area).
  const [windowPct, setWindowPct] = useState<number | null>(initialWindowPct ?? (initialMode === "simple" ? 15 : null));
  const [g, setG] = useState<Geometry>({
    grossArea: facadeOf(initialDims ?? DEFAULT_DIMS),
    windowCount: 12,
    windowW: 1.4,
    windowH: 1.4,
    balconies: 0,
    recessDepth: 1,
    floorHeight: 2.6,
    perimeter: 2 * ((initialDims ?? DEFAULT_DIMS).length + (initialDims ?? DEFAULT_DIMS).width),
  });
  const [photoWindows, setPhotoWindows] = useState<WindowEstimate[]>([]);
  const [buildingReport, setBuildingReport] = useState<ReportInput | null>(null);
  const [warmotechOn, setWarmotechOn] = useState(false);
  const [targetU, setTargetU] = useState(initialTargetU ?? TARGET_U.wall);
  // The existing wall's U comes from step 1's heat-loss estimate; it is edited beside the target U.
  const [wallU, setWallU] = useState(1.2);
  const [showQuote, setShowQuote] = useState(false);
  const [buildingSummary, setBuildingSummary] = useState("");
  const [renovationSnapshot, setRenovationSnapshot] = useState<Record<string, unknown> | null>(null);
  // The quick view never sends building-calculator data with a quote.
  useEffect(() => { if (mode === "simple") { setBuildingSummary(""); setRenovationSnapshot(null); } }, [mode]);
  const applyGeometry = useCallback((patch: Partial<Geometry>) => {
    setG((s) => ({ ...s, ...patch }));
    if (patch.openingArea !== undefined) setWindowPct(null);
  }, []);

  // The rules run on the server; the page shows its answer ("…" until the first one arrives).
  const eg = useMemo<Geometry>(() => {
    if (mode === "simple" && areaOverride != null) return { ...g, grossArea: areaOverride, openingArea: 0, balconies: 0 };
    return part === "wall" && windowPct != null ? { ...g, openingArea: windowShareArea(g.grossArea, windowPct) } : g;
  }, [mode, areaOverride, part, g, windowPct]);
  const input = useMemo(() => ({ part, layers, geometry: eg, targetU }), [part, layers, eg, targetU]);
  const remote = useRemote(calculator?.layers, input);
  const result = remote.data && remote.data.layerR.length === layers.length ? remote.data : null;
  const u = result?.u ?? NaN;
  const status = result?.status;
  const q = result?.quantities ?? NO_QUANTITIES;
  const firstInsul = layers.findIndex((l) => materialById(l.materialId).insulation);

  // Simple view: the visitor picks the thickness directly; the page only counts sheets and packages.
  const pickProduct = (id: string) => setLayers((ls) => ls.map((l, j) => {
    if (j !== firstInsul) return l;
    const sizes = Object.keys(materialById(id).packs ?? {}).map(Number);
    const mm = sizes.length && !sizes.includes(l.mm) ? sizes.reduce((b, x) => (Math.abs(x - l.mm) < Math.abs(b - l.mm) ? x : b)) : l.mm;
    return { ...l, materialId: id, mm };
  }));
  const pickMm = (mm: number) => setLayers((ls) => ls.map((l, j) => (j === firstInsul ? { ...l, mm } : l)));

  const boardId = firstInsul >= 0 ? layers[firstInsul].materialId : SIMPLE_BOARDS[0].id;
  const setDimsAndArea = (d: SimpleDims, w: WallPick = wallPick) => {
    setDims(d);
    setWallPick(w);
    setAreaOverride(null);
    setG((s) => ({ ...s, grossArea: facadeOf(d, w), perimeter: 2 * (d.length + d.width), openingArea: undefined }));
  };
  const enterSimple = () => {
    setMode("simple");
    setPart("wall");
    setLayers(withBoard(wallPreset(wallId).layers, boardId));
    setTargetU((t) => (t > 0 ? t : TARGET_U.wall));
    setDimsAndArea(dims, wallPick);
    setWindowPct((p) => p ?? 15);
  };

  const pickPart = (p: PartId) => {
    setPart(p);
    setDropped([]);
    setLayers(PRESETS[p][0].layers);
    setTargetU(TARGET_U[p]);
  };
  const setLayer = (i: number, patch: Partial<Layer>) =>
    setLayers((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  const setGeo = (k: keyof Geometry) => (v: number) => setG((s) => ({ ...s, [k]: v }));
  const totalMm = layers.reduce((s, l) => s + l.mm, 0) || 1;

  const insulLayer = firstInsul >= 0 ? layers[firstInsul] : undefined;
  const wallEps = useMemo(() => (part === "wall" && insulLayer ? { materialId: insulLayer.materialId, mm: insulLayer.mm } : null), [part, insulLayer?.materialId, insulLayer?.mm]);
  // Warmotech openings: photo windows (confirmed) win; otherwise count × size. A share in % has no sizes.
  const wt = useMemo(() => {
    const photo = photoWindows.filter((w) => w.included && w.width > 0 && w.height > 0);
    if (photo.length) {
      const groups = new Map<string, WarmotechOpening>();
      for (const w of photo) {
        const width = Math.round(w.width * 1000), height = Math.round(w.height * 1000), key = `${width}x${height}`;
        const gr = groups.get(key);
        if (gr) gr.qty++; else groups.set(key, { label: `F${groups.size + 1}`, width, height, qty: 1 });
      }
      const openings = [...groups.values()];
      return { openings, count: photo.length, metres: openings.reduce((s, o) => s + (2 * (o.width + o.height) * o.qty) / 1000, 0), source: "fotolt" };
    }
    if (windowPct == null && g.openingArea === undefined && g.windowCount > 0 && g.windowW > 0 && g.windowH > 0) {
      const openings = [{ label: "A1", width: Math.round(g.windowW * 1000), height: Math.round(g.windowH * 1000), qty: Math.round(g.windowCount) }];
      return { openings, count: openings[0].qty, metres: q.warmotechM || (2 * (g.windowW + g.windowH) * g.windowCount), source: "arv ja mõõdud" };
    }
    return { openings: [] as WarmotechOpening[], count: 0, metres: 0, source: "" };
  }, [photoWindows, windowPct, g.openingArea, g.windowCount, g.windowW, g.windowH, q.warmotechM]);

  const bomLines: PriceLine[] = [
    ...q.byMaterial.filter((b) => b.m3 > 0).map((b) => ({ id: `${part}-ins-${b.materialId}-${b.mm}`, name: `${materialById(b.materialId).name} ${b.mm} mm`, qty: Math.round(b.m3 * 100) / 100, unit: "m³", price: NaN, tag: partL(part) })),
    ...(warmotechOn && wt.metres > 0 ? [{ id: "warmotech", tag: tx("Aknad", "Windows", "Окна", "Logi"), name: "Warmotech aknaprofiil", qty: Math.round(wt.metres * 10) / 10, unit: "jm", price: NaN, note: "Hinnang ümbermõõdust; täpne profiilide, kruvide ja liimi arv Optimaatoris" }] : []),
    ...(q.frostXpsM2 > 0 ? [{ id: "xps", tag: partL(part), name: "Finnfoam XPS külmakaitse", qty: Math.round(q.frostXpsM2 * 10) / 10, unit: "m²", price: NaN }] : []),
  ];
  const technical: [string, string][] = [
    [tx("Konstruktsioon", "Construction", "Конструкция", "Konstrukcija"), partL(part)],
    ...(buildingReport?.wallScope ? [[tx("Soojustatavad seinad", "Walls to insulate", "Утепляемые стены", "Siltināmās sienas"), buildingReport.wallScope] as [string, string]] : []),
    [tx("Kihid", "Layers", "Слои", "Slāņi"), layers.map((l) => `${shortName(materialById(l.materialId).id)} ${l.mm} mm`).join(" · ")],
    [tx("U-arv", "U-value", "U-значение", "U-vērtība"), `${fmt(u, 3)} W/m²K (${tx("võrdlus", "reference", "норма", "atsauce")} ≤ ${fmt(TARGET_U[part], 2)})`],
    [tx("Soojustatav pind", "Area to insulate", "Утепляемая площадь", "Siltināmā platība"), `${fmt(q.area)} m²`],
    ...(part === "wall" ? [[tx("Aknad ja uksed", "Windows and doors", "Окна и двери", "Logi un durvis"), windowPct != null ? `${windowPct}% ${tx("fassaadist", "of facade", "фасада", "no fasādes")} (${fmt(eg.openingArea ?? 0)} m²)` : `${fmt(eg.openingArea ?? g.windowCount * g.windowW * g.windowH)} m²`] as [string, string]] : []),
    [tx("Soojustust kokku (+5%)", "Insulation total (+5%)", "Утеплителя всего (+5%)", "Siltinājums kopā (+5%)"), `${fmt(q.insulationM3)} m³ · ~${Number.isFinite(q.packs) ? q.packs : "…"} ${tx("pakki", "packs", "упак.", "iepak.")}${q.sheets ? ` · ${q.sheets} ${tx("plaati", "boards", "плит", "plātnes")}` : ""} · ${fmt(q.trucks, 2)} ${tx("poolhaagist", "semi-trailers", "полуприцепа", "puspiekabes")}`],
    ...(warmotechOn && wt.metres > 0 ? [["Warmotech", `${wt.count} ${tx("akent", "windows", "окон", "logi")} · ${fmt(wt.metres)} jm`] as [string, string]] : []),
  ];
  const partSummary = [
    `[${PART_LABEL[part]}] ${layers.map((l) => `${shortName(materialById(l.materialId).id)} ${l.mm} mm`).join(" · ")} · U ${fmt(u, 3)} · ${fmt(q.area)} m² · ${fmt(q.insulationM3)} m³ (~${q.packs} pakki${q.sheets ? `, ${q.sheets} plaati` : ""})`,
  ];
  const savedParts = PARTS.filter((p) => saved[p]);
  const addToProject = () => setSaved((s) => ({ ...s, [part]: { lines: bomLines.filter((l) => l.id !== "warmotech" || part === "wall"), summary: partSummary, tech: { layers: layers.map((l) => `${shortName(materialById(l.materialId).id)} ${l.mm} mm`).join(" · "), u, area: q.area, m3: q.insulationM3, packs: Number.isFinite(q.packs) ? q.packs : 0, sheets: q.sheets || 0, trucks: q.trucks } } }));
  const projectLines: PriceLine[] = savedParts.length ? savedParts.flatMap((p) => saved[p]!.lines) : bomLines.filter((l) => !dropped.includes(l.id));
  // Report summary: once parts are saved, one line per saved part plus the project total, instead of only the active tab.
  const savedTech = savedParts.filter((p) => saved[p]!.tech);
  const reportTechnical: [string, string][] = savedTech.length ? [
    ...(buildingReport?.wallScope && saved.wall ? [[tx("Soojustatavad seinad", "Walls to insulate", "Утепляемые стены", "Siltināmās sienas"), buildingReport.wallScope] as [string, string]] : []),
    ...savedTech.map((p) => { const t = saved[p]!.tech!; return [partL(p), `${t.layers} · U ${fmt(t.u, 3)} · ${fmt(t.area)} m² · ${fmt(t.m3)} m³ · ~${t.packs} ${tx("pakki", "packs", "упак.", "iepak.")}${t.sheets ? ` · ${t.sheets} ${tx("plaati", "boards", "плит", "plātnes")}` : ""}`] as [string, string]; }),
    [tx("Soojustust kokku (+5%)", "Insulation total (+5%)", "Утеплителя всего (+5%)", "Siltinājums kopā (+5%)"), (() => { const tt = savedTech.reduce((a, p) => { const t = saved[p]!.tech!; return { m3: a.m3 + t.m3, packs: a.packs + t.packs, sheets: a.sheets + t.sheets, trucks: a.trucks + t.trucks }; }, { m3: 0, packs: 0, sheets: 0, trucks: 0 }); return `${fmt(tt.m3)} m³ · ~${tt.packs} ${tx("pakki", "packs", "упак.", "iepak.")}${tt.sheets ? ` · ${tt.sheets} ${tx("plaati", "boards", "плит", "plātnes")}` : ""} · ${fmt(tt.trucks, 2)} ${tx("poolhaagist", "semi-trailers", "полуприцепа", "puspiekabes")}`; })()],
    ...(warmotechOn && wt.metres > 0 && saved.wall ? [["Warmotech", `${wt.count} ${tx("akent", "windows", "окон", "logi")} · ${fmt(wt.metres)} jm`] as [string, string]] : []),
  ] : technical;
  // × in the material list: drop the row from its saved part (the part goes when empty) or from the active view.
  const removeLine = (id: string) => {
    if (!savedParts.length) { setDropped((d) => [...d, id]); return; }
    setSaved((s) => { const n = { ...s }; for (const p of PARTS) { const e = n[p]; if (!e) continue; const lines = e.lines.filter((l) => l.id !== id); if (lines.length) n[p] = { ...e, lines }; else delete n[p]; } return n; });
  };
  const reportNotes = [lang && lang !== "et" ? tx("", "Simplified estimate by EN ISO 6946; the final solution is confirmed with the designer. Thermal bridges and condensation are not included.", "Упрощённый расчёт по EN ISO 6946; окончательное решение подтверждает проектировщик. Мостики холода и конденсация не учитываются.", "Vienkāršots aprēķins pēc EN ISO 6946; galīgo risinājumu apstiprina projektētājs. Aukstuma tilti un kondensācija netiek ņemti vērā.") : `${DISCLAIMER} Külmasildu ja kondensatsiooni ei arvestata.`, tx("Hinnad sisestab kasutaja; Estplasti pakkumine täpsustab hinnad ja tarne.", "Prices are entered by you; the Estplast offer confirms prices and delivery.", "Цены вводит пользователь; предложение Estplast уточнит цены и доставку.", "Cenas ievada lietotājs; Estplast piedāvājums precizēs cenas un piegādi.")];

  const summary = [
    buildingSummary,
    `Konstruktsioon: ${PART_LABEL[part]}`,
    ...layers.map((l) => `  - ${materialById(l.materialId).name} ${l.mm} mm`),
    `U-arv: ${fmt(u, 3)} W/m²K (võrdlus ${fmt(TARGET_U[part], 2)})`,
    windowPct != null && part === "wall" ? `Aknad ja uksed: ${windowPct}% fassaadist (${fmt(eg.openingArea ?? 0)} m²)` : "",
    `Soojustatav pind: ${fmt(q.area)} m²`,
    ...q.byMaterial.map((b) => `  [${PART_LABEL[part]}] ${materialById(b.materialId).name} ${b.mm} mm: ${fmt(b.m3)} m³`),
    ...(savedParts.length ? ["", "Projekti read:", ...savedParts.flatMap((p) => saved[p]!.summary), ...savedParts.flatMap((p) => saved[p]!.lines.map((l) => `  [${l.tag}] ${l.name}: ${fmt(l.qty)} ${l.unit}`)), "", "Aktiivne vaade:"] : []),
    `Kokku soojustust: ${fmt(q.insulationM3)} m³ (~${q.packs} pakki${q.sheets ? `, ${q.sheets} plaati` : ""}, ${fmt(q.trucks, 2)} poolhaagist)`,
    warmotechOn && wt.metres > 0 ? `[Aknad] Warmotech aknaprofiil: ${fmt(wt.metres)} jm (${wt.count} akent, ${wt.source}): ${wt.openings.map((o) => `${o.width}×${o.height} mm × ${o.qty}`).join(", ")}` : "",
    q.frostXpsM2 ? `[${PART_LABEL[part]}] Finnfoam XPS külmakaitse: ${fmt(q.frostXpsM2)} m²` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 text-foreground">
      <div hidden={lockMode} role="tablist" aria-label="Kalkulaatori vaade" className="inline-flex rounded-sm border-2 border-border p-1">
        {([["simple", "Lihtne", "3 küsimust"], ["pro", "Detailne", "kihid, aadress, katus"]] as const).map(([m, name, hint]) => (
          <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => (m === "simple" ? enterSimple() : setMode("pro"))}
            className={`flex flex-col items-start rounded-sm px-4 py-2 text-left ${mode === m ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}>
            <span className="text-base font-black uppercase">{name}</span><span className="text-xs opacity-80">{hint}</span>
          </button>
        ))}
      </div>
      {mode === "simple" && (
        <SimpleEstimate calculator={calculator} boardId={boardId} dims={dims} walls={wallPick} onDims={setDimsAndArea} mm={insulLayer?.mm ?? 0} onMm={pickMm} onProduct={pickProduct}
          windowPct={windowPct ?? 15} onWindowPct={(v) => { setAreaOverride(null); setWindowPct(v); }} areaOverride={areaOverride} onArea={setAreaOverride} targetU={targetU} layers={layers} geometry={eg} result={result} settled={remote.fresh && !!result}
          lang={lang} error={remote.error} onQuote={() => setShowQuote(true)} onDetail={() => (onOpenDetail ? onOpenDetail({ wall: wallId, material: boardId, windows: windowPct, target: targetU, ...dims }) : setMode("pro"))} />
      )}
      <div hidden={mode === "simple"} className="space-y-6">
      {mode !== "simple" && <BuildingRenovation calculate={calculator?.renovation} lookup={lookupBuildings} analysePhoto={analysePhoto} streetViewKey={streetViewKey} lang={lang} initialDims={dims} onGeometry={applyGeometry} eps={wallEps} onSummary={setBuildingSummary} onSnapshot={setRenovationSnapshot} onReport={setBuildingReport} onWindows={setPhotoWindows} wallU={wallU} />}
      <div role="tablist" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {PARTS.map((p) => (
          <button
            key={p}
            role="tab"
            aria-selected={part === p}
            onClick={() => pickPart(p)}
            className={`h-14 rounded-sm border-2 text-lg font-black uppercase tracking-wide ${
              part === p ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-muted"
            }`}
          >
            {partL(p)}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-6">
          <section className="rounded-sm border-2 border-border bg-card p-4">
            <p className="text-xs font-bold uppercase text-accent">{tx("Samm 2 · soojustus", "Step 2 · insulation", "Шаг 2 · утепление", "2. solis · siltinājums")}</p>
            <h2 className="mb-3 text-xl font-black uppercase">{tx("Konstruktsioon ja EPS", "Construction and EPS", "Конструкция и EPS", "Konstrukcija un EPS")}</h2>
            <div className="mb-4 flex flex-wrap gap-2">
              {PRESETS[part].map((p) => (
                <button
                  key={p.name}
                  onClick={() => setLayers(p.layers)}
                  className="rounded-sm border-2 border-border px-3 py-2 text-sm font-bold hover:bg-muted"
                >
                  {presetL(p.name)}
                </button>
              ))}
            </div>

            <p className="mb-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">{tx("SEINA LÄBILÕIGE", "WALL CROSS-SECTION", "РАЗРЕЗ СТЕНЫ", "SIENAS GRIEZUMS")}</p>
            <div className="mb-2 flex h-16 overflow-hidden rounded-sm border-2 border-border" aria-label={tx("Kihtide läbilõige", "Layer cross-section", "Разрез слоёв", "Slāņu griezums")}>
              {layers.map((l, i) => {
                const m = materialById(l.materialId);
                const pct = (l.mm / totalMm) * 100;
                return (
                <div
                  key={i}
                  title={`${m.name} ${l.mm} mm`}
                  style={{ width: `${pct}%` }}
                  className={`flex min-w-0 flex-col items-center justify-center border-r border-border px-1 text-center last:border-r-0 ${
                    m.insulation ? "bg-primary/70 text-primary-foreground" : "bg-muted text-muted-foreground"
                  }`}
                >
                  {pct >= 14 && <span className="w-full truncate text-[11px] font-black uppercase leading-tight">{shortName(m.id)}</span>}
                  {pct >= 7 && <span className="text-xs font-bold tabular-nums leading-tight">{l.mm} mm</span>}
                </div>
                );
              })}
            </div>
            <div className="mb-4 space-y-1">
              <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5"><span className="h-3 w-4 shrink-0 rounded-sm border border-border bg-primary/70" />{tx("EPS soojustus", "EPS insulation", "Утепление EPS", "EPS siltinājums")}</span>
                <span className="flex items-center gap-1.5"><span className="h-3 w-4 shrink-0 rounded-sm border border-border bg-muted" />{tx("Olemasolev konstruktsioon", "Existing construction", "Существующая конструкция", "Esošā konstrukcija")}</span>
              </p>
              <p className="text-xs text-muted-foreground">
                {layers.map((l) => `${shortName(materialById(l.materialId).id)} ${l.mm} mm`).join(" · ")}
              </p>
            </div>

            {/* Same product + thickness pickers as the quick calculator; other layers keep a material + mm row. */}
            <ul className="space-y-3">
              {layers.map((l, i) => {
                const isEps = EPS_PRODUCTS.some((m) => m.id === l.materialId);
                const remove = (
                  <button type="button" onClick={() => setLayers((ls) => ls.filter((_, j) => j !== i))} aria-label={tx("Eemalda kiht", "Remove layer", "Удалить слой", "Noņemt slāni")}
                    className="h-12 w-12 shrink-0 self-end rounded-sm border-2 border-border font-black hover:bg-muted">×</button>
                );
                const r = <span className="shrink-0 self-end pb-3 text-xs text-muted-foreground">R {fmt(result?.layerR[i] ?? NaN, 2)}</span>;
                return isEps ? (
                  <li key={i} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 rounded-sm border-2 border-primary/40 bg-primary/5 p-3 sm:grid-cols-[minmax(0,1fr)_160px_auto_auto]">
                    <label htmlFor={`pro-eps-${i}`} className="flex min-w-0 flex-col gap-1 text-sm font-semibold">
                      EPS
                      <select id={`pro-eps-${i}`} value={l.materialId} className={selectCls} onChange={(e) => {
                        const sizes = sizesOf(e.target.value);
                        setLayer(i, { materialId: e.target.value, mm: sizes.includes(l.mm) ? l.mm : snapMm(l.mm, sizes) });
                      }}>
                        {EPS_PRODUCTS.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                      </select>
                    </label>
                    <div className="col-start-2 row-start-1 flex items-end sm:hidden">{remove}</div>
                    <ThicknessSelect id={`pro-mm-${i}`} label={tx("Plaadi paksus", "Board thickness", "Толщина плиты", "Plātnes biezums")} value={l.mm} onChange={(mm) => setLayer(i, { mm })} sizes={sizesOf(l.materialId)} />
                    {r}
                    <div className="hidden sm:flex">{remove}</div>
                  </li>
                ) : (
                  <li key={i} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 rounded-sm border border-border p-3 sm:grid-cols-[minmax(0,1fr)_160px_auto_auto]">
                    <label className="flex min-w-0 flex-col gap-1 text-sm font-semibold">
                      {tx("Kiht", "Layer", "Слой", "Slānis")} {i + 1}
                      <select value={l.materialId} onChange={(e) => setLayer(i, { materialId: e.target.value })} className={selectCls}>
                        {MATERIALS.map((m) => <option key={m.id} value={m.id}>{m.name} · λ {m.lambda}{m.verify ? " *" : ""}</option>)}
                      </select>
                    </label>
                    <div className="col-start-2 row-start-1 flex items-end sm:hidden">{remove}</div>
                    <label className="flex min-w-0 flex-col gap-1 text-sm font-semibold">
                      {tx("Paksus", "Thickness", "Толщина", "Biezums")}
                      <span className="flex items-center gap-2">
                        <input type="number" inputMode="numeric" min={LOGISTICS.minMm} max={LOGISTICS.maxMm} value={l.mm}
                          onChange={(e) => setLayer(i, { mm: Math.min(LOGISTICS.maxMm, Math.max(LOGISTICS.minMm, Number(e.target.value))) })}
                          className="h-12 w-full min-w-0 rounded-sm border-2 border-border bg-background px-3 text-lg font-bold" />
                        <span className="shrink-0 text-sm text-muted-foreground">mm</span>
                      </span>
                    </label>
                    {r}
                    <div className="hidden sm:flex">{remove}</div>
                  </li>
                );
              })}
            </ul>
            <button
              onClick={() => setLayers((ls) => [...ls, { materialId: "eps100", mm: 100 }])}
              className="mt-3 h-12 rounded-sm border-2 border-dashed border-border px-4 font-bold hover:bg-muted"
            >
              + {tx("Lisa kiht", "Add layer", "Добавить слой", "Pievienot slāni")}
            </button>
            <p className="mt-2 text-xs text-muted-foreground">{"\n"}</p>

            {firstInsul >= 0 && (
              <div className="mt-4 flex flex-wrap items-end gap-3 rounded-sm bg-muted p-3">
                {part === "wall" && <NumField compact label={tx("Olemasoleva seina U", "Existing wall U", "U существующей стены", "Esošās sienas U")} value={wallU} min={0.01} step={0.01} unit="W/m²K" onChange={setWallU} />}
                <NumField compact label={tx("Siht U-arv", "Target U-value", "Целевое U", "Mērķa U-vērtība")} value={targetU} min={0.01} step={0.01} unit="W/m²K" onChange={setTargetU} />
                <button
                  onClick={() => { if (!remote.fresh || result?.requiredMm == null) return; const id = layers[firstInsul]!.materialId; setLayer(firstInsul, { mm: EPS_PRODUCTS.some((m) => m.id === id) ? snapMm(result.requiredMm, sizesOf(id)) : result.requiredMm }); }}
                  disabled={!remote.fresh || result?.requiredMm == null}
                  className="h-10 shrink-0 rounded-sm bg-foreground px-4 text-sm font-bold text-background disabled:opacity-50"
                >
                  {tx("Arvuta vajalik paksus", "Calculate required thickness", "Рассчитать нужную толщину", "Aprēķināt vajadzīgo biezumu")}
                </button>
              </div>
            )}
          </section>

          <section hidden className="rounded-sm border-2 border-border bg-card p-4">
            <h2 className="mb-3 text-xl font-black uppercase">Mõõdud ja avad</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {part === "wall" ? <div className="rounded-sm bg-muted/40 p-3 text-sm"><span className="text-muted-foreground">Fassaadi brutopind (sammust 1 — valitud seinad)</span><p className="mt-1 text-xl font-black">{fmt(g.grossArea)} m²</p></div> : <NumField label="Pind" value={g.grossArea} unit="m²" onChange={setGeo("grossArea")} />}
              {part === "foundation" && <NumField label="Hoone perimeeter" value={g.perimeter} unit="m" onChange={setGeo("perimeter")} />}
              {part === "wall" && (
                <>
                  <div className="sm:col-span-2">
                    <p className="mb-1 text-sm font-semibold">Aknad ja uksed</p>
                    <div className="inline-flex flex-wrap gap-2" role="radiogroup" aria-label="Kuidas aknad sisestada">
                      {([["count", "Arv ja mõõdud"], ["pct", "Osakaal fassaadist %"]] as const).map(([k, label]) => {
                        const on = k === "pct" ? windowPct != null : windowPct == null;
                        return <button key={k} type="button" role="radio" aria-checked={on} onClick={() => { setWindowPct(k === "pct" ? 15 : null); setG((s) => ({ ...s, openingArea: undefined })); }}
                          className={`h-11 rounded-sm border-2 px-3 text-sm font-bold ${on ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted"}`}>{label}</button>;
                      })}
                    </div>
                  </div>
                  {windowPct != null && (
                    <div className="sm:col-span-2">
                      <label htmlFor="pro-window-pct" className="text-sm font-semibold">Akende ja uste osa fassaadist</label>
                      <div className="mt-1 flex items-center gap-3">
                        <input id="pro-window-pct" type="range" min={0} max={60} step={1} value={windowPct} onChange={(e) => setWindowPct(Number(e.target.value))} className="w-full accent-primary" />
                        <span className="w-16 shrink-0 text-right text-lg font-black tabular-nums">{windowPct}%</span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">≈ {fmt(eg.openingArea ?? 0)} m² avasid. Warmotechi profiilipikkuse jaoks vali „Arv ja mõõdud“.</p>
                    </div>
                  )}
                  {windowPct == null && g.openingArea !== undefined && <div className="sm:col-span-2"><div className="rounded-sm bg-muted/40 p-3 text-sm"><span className="text-muted-foreground">Avade kogupind (sammust 1)</span><p className="mt-1 text-xl font-black">{fmt(g.openingArea)} m²</p></div><p className="mt-2 text-xs text-muted-foreground">Warmotechi profiilipikkus vajab akende arvu ja mõõte eraldi.</p><button onClick={() => setG((s) => ({ ...s, openingArea: undefined }))} className="mt-2 text-sm font-bold text-accent underline">Kasuta akende arvu ja mõõte</button></div>}
                  {windowPct == null && <>
                  <NumField label="Akende arv" value={g.windowCount} onChange={setGeo("windowCount")} />
                  <div className="grid grid-cols-2 gap-2">
                    <NumField label="Akna laius" value={g.windowW} step={0.05} unit="m" onChange={setGeo("windowW")} />
                    <NumField label="Akna kõrgus" value={g.windowH} step={0.05} unit="m" onChange={setGeo("windowH")} />
                  </div>
                  </>}
                  <NumField label="Süvendatud rõdud" value={g.balconies} onChange={setGeo("balconies")} />
                  <div className="grid grid-cols-2 gap-2">
                    <NumField label="Süvendi sügavus" value={g.recessDepth} step={0.1} unit="m" onChange={setGeo("recessDepth")} />
                    <NumField label="Korruse kõrgus" value={g.floorHeight} step={0.1} unit="m" onChange={setGeo("floorHeight")} />
                  </div>
                </>
              )}
            </div>
          </section>
        </div>

        <aside className="min-w-0 space-y-4 lg:sticky lg:top-4 lg:self-start">
          <div className="rounded-sm border-2 border-border bg-card p-4">
            <p className="text-sm font-bold uppercase text-muted-foreground">{tx("U-arv", "U-value", "U-значение", "U-vērtība")}</p>
            <p className="text-5xl font-black tabular-nums">{fmt(u, 3)}</p>
            <p className="text-sm text-muted-foreground">W/m²K · {tx("võrdlus", "reference", "норма", "atsauce")} ≤ {fmt(TARGET_U[part], 2)}</p>
            {status ? <p className={`mt-3 flex min-h-12 w-full items-center gap-2 rounded-sm border-2 px-3 py-2 text-base font-bold ${STATUS_CLASS[status]}`}><span aria-hidden="true" className="text-lg leading-none">{STATUS_ICON[status]}</span>{tx(...STATUS_TEXT[status])}</p>
              : calculator ? <p className="mt-3 flex min-h-12 w-full items-center rounded-sm border-2 border-border bg-muted px-3 py-2 text-base font-bold">{remote.error ? tx("Arvutus ei vastanud — proovi uuesti", "Calculation did not respond — try again", "Расчёт не ответил — попробуйте снова", "Aprēķins neatbildēja — mēģiniet vēlreiz") : tx("Arvutan…", "Calculating…", "Считаю…", "Aprēķinu…")}</p> : null}
          </div>

          <div className="rounded-sm border-2 border-border bg-card p-4">
            <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-base">
              <dt className="text-muted-foreground">{tx("Soojustatav pind", "Area to insulate", "Утепляемая площадь", "Siltināmā platība")}</dt>
              <dd className="text-right font-bold">{fmt(q.area)} m²</dd>
              <dt className="text-muted-foreground">{tx("Soojustus (+5%)", "Insulation (+5%)", "Утеплитель (+5%)", "Siltinājums (+5%)")}</dt>
              <dd className="text-right font-bold">{fmt(q.insulationM3)} m³</dd>
              <dt className="text-muted-foreground">{tx("Pakke", "Packs", "Упаковок", "Iepakojumi")} (~{LOGISTICS.packM3} m³)</dt>
              <dd className="text-right font-bold">{Number.isFinite(q.packs) ? q.packs : "…"}</dd>
              {q.sheets ? <><dt className="text-muted-foreground">{tx("Plaate", "Boards", "Плит", "Plātnes")} (1000 × 1200 mm)</dt><dd className="text-right font-bold">{q.sheets}</dd></> : null}
              <dt className="text-muted-foreground">{tx("Poolhaagiseid", "Semi-trailers", "Полуприцепов", "Puspiekabes")}</dt>
              <dd className="text-right font-bold">{fmt(q.trucks, 2)}</dd>
            </dl>
            <div className="mt-3 h-3 overflow-hidden rounded-sm bg-muted" aria-label={tx("Viimase koorma täituvus", "Last load fill", "Заполнение последнего рейса", "Pēdējās kravas aizpildījums")}>
              <div className="h-full bg-primary" style={{ width: `${Math.min(100, q.truckPct || (q.trucks ? 100 : 0))}%` }} />
            </div>

            {q.frostXpsM2 > 0 && (
              <p className="mt-3 rounded-sm border border-border p-2 text-sm">
                <b>Finnfoam XPS</b> {tx("külmakaitse", "frost protection", "защита от промерзания", "sala aizsardzība")}: {fmt(q.frostXpsM2)} m²
              </p>
            )}
          </div>

          {part === "wall" && (
            <div className="rounded-sm border-2 border-border bg-card p-4">
              <label className="flex items-start gap-2 text-base font-bold">
                <input type="checkbox" checked={warmotechOn} onChange={(e) => setWarmotechOn(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[var(--primary)]" />
                <span>{tx("Lisa Warmotech aknaprofiilid", "Add Warmotech window profiles", "Добавить оконные профили Warmotech", "Pievienot Warmotech logu profilus")}<span className="block text-sm font-normal text-muted-foreground">{tx("Soe aknapaigaldus soojustuse tasapinnas — kogus tuleb samadest akendest.", "Warm window installation in the insulation plane — the quantity comes from the same windows.", "Тёплый монтаж окон в плоскости утепления — количество берётся из тех же окон.", "Silta logu montāža siltinājuma plaknē — daudzums no tiem pašiem logiem.")}</span></span>
              </label>
              {warmotechOn && (wt.metres > 0 ? <>
                <p className="mt-3 text-sm">{wt.count} {tx("akent", "windows", "окон", "logi")} · {tx("ümbermõõt kokku", "total perimeter", "общий периметр", "kopējais perimetrs")} <b>{fmt(wt.metres)} jm</b> <span className="text-muted-foreground">({wt.source})</span></p>
                {onOpenWarmotech && wt.openings.length > 0 && <button type="button" onClick={() => onOpenWarmotech(wt.openings)} className="mt-3 h-12 w-full rounded-sm border-2 border-primary px-3 text-sm font-black uppercase text-foreground hover:bg-muted">{tx("Täpne lõikeplaan Optimaatoris →", "Exact cutting plan in the Optimator →", "Точный план раскроя в Оптиматоре →", "Precīzs griešanas plāns Optimatorā →")}</button>}
                <p className="mt-2 text-xs text-muted-foreground">{tx("Optimaator arvutab profiilid, jätkud, kruvid ja liimi; seal saab valida ka ainult alumise serva (tasandustala tugiklotsidel).", "The Optimator calculates profiles, joints, screws and glue; it can also do the bottom edge only.", "Оптиматор рассчитает профили, стыки, винты и клей; можно выбрать только нижний край.", "Optimators aprēķina profilus, savienojumus, skrūves un līmi; var izvēlēties tikai apakšējo malu.")}</p>
              </> : <p className="mt-3 text-sm text-muted-foreground">{tx("Sisesta akende arv ja mõõdud („Arv ja mõõdud“) või tuvasta aknad fotolt — protsendist profiili pikkust ei saa.", "Detect the windows from a drawing or photo — a percentage gives no profile length.", "Распознайте окна по чертежу или фото — из процента длину профиля не получить.", "Atpazīstiet logus no rasējuma vai foto — no procentiem profila garumu nevar iegūt.")}</p>)}
            </div>
          )}
          <button type="button" onClick={addToProject} disabled={!result || !remote.fresh} className="h-14 w-full rounded-sm bg-primary text-base font-black uppercase text-primary-foreground disabled:opacity-50">{saved[part] ? `${tx("Uuenda projektis", "Update in project", "Обновить в проекте", "Atjaunināt projektā")} (${partL(part)})` : `${tx("Lisa projekti", "Add to project", "Добавить в проект", "Pievienot projektam")} +`}</button>
          {savedParts.length > 0 && <ul aria-label={tx("Projekti read", "Project rows", "Строки проекта", "Projekta rindas")} className="space-y-1 text-sm">{savedParts.map((p) => <li key={p} className="flex items-center justify-between gap-2 rounded-sm border border-border px-2 py-1"><span className="min-w-0"><b>{partL(p)}</b> · {saved[p]!.lines.length} {tx("rida", "rows", "строк", "rindas")}</span><button type="button" aria-label={`${tx("Eemalda projektist", "Remove from project", "Удалить из проекта", "Noņemt no projekta")}: ${partL(p)}`} onClick={() => setSaved((s) => { const n = { ...s }; delete n[p]; return n; })} className="h-8 w-8 shrink-0 rounded-sm border-2 border-border font-black hover:bg-muted">×</button></li>)}</ul>}
          <a href="#project-report" className="flex h-12 w-full items-center justify-center rounded-sm border-2 border-primary text-sm font-black uppercase">{tx("Vaata projekti ja hindu ↓", "See project and prices ↓", "Проект и цены ↓", "Skatīt projektu un cenas ↓")}</a>
          <p className="text-xs text-muted-foreground">{reportNotes[0]}</p>
        </aside>
      </div>
      <ProjectReport technical={reportTechnical} building={buildingReport} lines={projectLines} notes={reportNotes} onQuote={() => setShowQuote(true)} canQuote={!!result} onRemoveLine={removeLine} lang={lang} />
      </div>

      {showQuote && <QuoteForm submit={submitQuote} summary={summary} calculation={{ part, layers: layers.map((layer) => ({ ...layer, lambda: materialById(layer.materialId).lambda, sourceUrl: materialById(layer.materialId).sourceUrl })), geometry: eg, windowPct: part === "wall" ? windowPct : null, mode, uValue: u, quantities: q, renovation: renovationSnapshot, assumptions: { disclaimer: DISCLAIMER, logistics: { ...LOGISTICS, ...result?.assumptions }, referenceU: TARGET_U[part], thermalBridgesIncluded: false, condensationIncluded: false } }} onClose={() => setShowQuote(false)} />}
    </div>
  );
}
