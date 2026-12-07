// Self-contained quick view: sheet and package count for a chosen thickness. Imports only React and siblings.
import { useMemo, useState } from "react";
import { useRemote, type Calculator, type Geometry, type LayersResult } from "./calc";
import { NumberField } from "./controls";
import { windowShareArea } from "./geometry";
import { LOGISTICS, MATERIALS, SALES_PHONE, materialById, type Layer } from "./data";

export type CalcLang = "et" | "en" | "ru" | "lv";
export type Tx = (et: string, en: string, ru: string, lv: string) => string;
export const makeTx = (lang: CalcLang = "et"): Tx => (et, en, ru, lv) => ({ et, en, ru, lv })[lang];
const WALL_TX: Record<string, [string, string, string, string, string, string, string, string]> = {
  front: ["Esisein", "ees", "Front wall", "front", "Передняя стена", "перед", "Priekšējā siena", "priekša"],
  back: ["Tagasein", "taga", "Back wall", "back", "Задняя стена", "зад", "Aizmugurējā siena", "aizmugure"],
  left: ["Vasak külg", "vasak", "Left side", "left", "Левая сторона", "левая", "Kreisā puse", "kreisā"],
  right: ["Parem külg", "parem", "Right side", "right", "Правая сторона", "правая", "Labā puse", "labā"],
};
const wallTx = (id: string, lang: CalcLang = "et") => { const w = WALL_TX[id]!; const i = { et: 0, en: 2, ru: 4, lv: 6 }[lang]; return { label: w[i]!, short: w[i + 1]! }; };
export type SimpleDims = { length: number; width: number; height: number };
/** Which of the four rectangular walls are insulated. */
export type WallPick = { front: boolean; back: boolean; left: boolean; right: boolean };
export const ALL_WALLS: WallPick = { front: true, back: true, left: true, right: true };
const WALLS: { id: keyof WallPick; label: string; short: string; side: "length" | "width" }[] = [
  { id: "front", label: "Esisein", short: "ees", side: "length" },
  { id: "back", label: "Tagasein", short: "taga", side: "length" },
  { id: "left", label: "Vasak külg", short: "vasak", side: "width" },
  { id: "right", label: "Parem külg", short: "parem", side: "width" },
];
/** Gross facade of the selected walls (m², gables excluded). */
export function simpleFacade(d: SimpleDims, w: WallPick) {
  const len = WALLS.reduce((s, x) => s + (w[x.id] ? Math.max(0, d[x.side]) : 0), 0);
  return Math.round(len * d.height * 10) / 10;
}
/** Metres without a trailing ",0" (10 m, not 10,0 m). */
const fmtM = (n: number) => fmt(n, 1).replace(/,0$/, "");
/** One line identifying the selected walls and sizes, for the saved PNG. */
export function wallSummary(d: SimpleDims, w: WallPick, windowPct: number, lang: CalcLang = "et") {
  const t = makeTx(lang);
  const picked = WALLS.filter((x) => w[x.id]);
  const walls = picked.map((x) => `${wallTx(x.id, lang).short} ${fmtM(d[x.side])} m`).join(", ");
  return `${t("Valitud mõõdud", "Selected sizes", "Выбранные размеры", "Izvēlētie izmēri")}: (${walls || "—"}) × ${t("kõrgus", "height", "высота", "augstums")} ${fmtM(d.height)} m · ${t("aknad", "windows", "окна", "logi")} ${windowPct}%`;
}
/** Facade boards (kept for the default board and the product-page hand-off). */
export const SIMPLE_BOARDS: { id: string; hint: string }[] = [
  { id: "epsSilver", hint: "hall grafiitplaat" },
  { id: "eps60", hint: "valge fassaadiplaat" },
];
/** Board thicknesses Estplast actually produces. */
export const THICKNESSES = [25, 50, 100, 150, 200];
/** Estplast boards with declared packaging (sheet size, boards and m² per pack per thickness). */
export const EPS_PRODUCTS = MATERIALS.filter((m) => m.brand === "Estplast" && m.packs).sort((a, b) => a.name.localeCompare(b.name, "et", { numeric: true }));
export const sizesOf = (id: string) => Object.keys(materialById(id).packs ?? {}).map(Number).filter((mm) => THICKNESSES.includes(mm)).sort((a, b) => a - b);
const fmt = (n: number | null | undefined, d = 1) => (n != null && Number.isFinite(n) ? n.toLocaleString("et-EE", { maximumFractionDigits: d, minimumFractionDigits: d }) : "…");
export const selectCls = "h-12 w-full min-w-0 rounded-sm border-2 border-border bg-background px-3 text-lg font-bold text-foreground";

export function ThicknessSelect({ value, onChange, label, id, sizes = THICKNESSES }: { value: number; onChange: (mm: number) => void; label: string; id: string; sizes?: number[] }) {
  const opts = sizes.includes(value) || !value ? sizes : [...sizes, value].sort((a, b) => a - b);
  return (
    <label htmlFor={id} className="flex min-w-0 flex-col gap-1 text-sm font-semibold">
      {label}
      <select id={id} value={value} onChange={(e) => onChange(Number(e.target.value))} className={selectCls}>
        {opts.map((mm) => <option key={mm} value={mm}>{mm} mm</option>)}
      </select>
    </label>
  );
}

/** Word-wraps text to a pixel width using the context's current font. */
function wrapText(x: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && x.measureText(next).width > maxW) { lines.push(line); line = word; }
    else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** Draws the result as a PNG and downloads it (browser only, on click). */
function saveImage(title: string, sub: string, rows: [string, string][], note: string) {
  const W = 800, pad = 40, lineH = 48, subH = 30;
  const c = document.createElement("canvas");
  const x = c.getContext("2d");
  if (!x) return;
  x.font = "bold 20px system-ui, sans-serif";
  const subLines = wrapText(x, sub, W - pad * 2);
  const H = pad * 2 + 90 + subLines.length * subH + rows.length * lineH + 60;
  c.width = W * 2; c.height = H * 2;
  x.scale(2, 2);
  x.fillStyle = "#ffffff"; x.fillRect(0, 0, W, H);
  x.fillStyle = "#0f3d2e"; x.fillRect(0, 0, W, 70);
  x.fillStyle = "#ffffff"; x.font = "bold 26px system-ui, sans-serif"; x.fillText("ESTPLAST · " + title, pad, 45);
  let y = 70 + pad + 10;
  x.fillStyle = "#0f3d2e"; x.font = "bold 20px system-ui, sans-serif";
  for (const l of subLines) { x.fillText(l, pad, y); y += subH; }
  y += 16;
  for (const [k, v] of rows) {
    x.fillStyle = "#555"; x.font = "20px system-ui, sans-serif"; x.fillText(k, pad, y);
    x.fillStyle = "#111"; x.font = "bold 22px system-ui, sans-serif"; x.textAlign = "right"; x.fillText(v, W - pad, y); x.textAlign = "left";
    x.strokeStyle = "#ddd"; x.beginPath(); x.moveTo(pad, y + 16); x.lineTo(W - pad, y + 16); x.stroke();
    y += lineH;
  }
  x.fillStyle = "#666"; x.font = "15px system-ui, sans-serif"; x.fillText(note, pad, y + 10);
  const a = document.createElement("a");
  a.download = "estplast-eps-kogus.png";
  a.href = c.toDataURL("image/png");
  a.click();
}

export function SimpleEstimate(props: {
  calculator?: Calculator;
  boardId: string;
  dims: SimpleDims;
  walls: WallPick;
  onDims: (d: SimpleDims, w?: WallPick) => void;
  mm: number;
  onMm: (mm: number) => void;
  onProduct: (id: string) => void;
  areaOverride: number | null;
  onArea: (m2: number | null) => void;
  windowPct: number;
  onWindowPct: (v: number) => void;
  targetU: number;
  layers: Layer[];
  geometry: Geometry;
  result: LayersResult | null;
  settled: boolean;
  error: boolean;
  onQuote: () => void;
  onDetail: () => void;
  lang?: CalcLang;
}) {
  const t = makeTx(props.lang);
  const { dims, walls, result, settled } = props;
  const q = result?.quantities;
  const gross = simpleFacade(dims, walls);
  const setDim = (k: keyof SimpleDims) => (v: number) => props.onDims({ ...dims, [k]: v });
  const toggleWall = (id: keyof WallPick) => props.onDims(dims, { ...walls, [id]: !walls[id] });
  const ready = settled && !!result;
  const product = materialById(props.boardId);
  const name = product.name;
  const pack = product.packs?.[props.mm];
  const rows: [string, string][] = [
    [t("Paksus", "Thickness", "Толщина", "Biezums"), `${props.mm} mm`],
    [t("Soojustatav pind", "Area to insulate", "Утепляемая площадь", "Siltināmā platība"), `${fmt(q?.area)} m²`],
    [t("EPS kogus (+5% varu)", "EPS amount (+5% spare)", "Количество EPS (+5% запас)", "EPS daudzums (+5% rezerve)"), `${fmt(q?.insulationM3)} m³`],
    ["EPS", name],
    [pack ? `${t("Pakke", "Packs", "Упаковок", "Iepakojumi")} (${pack.boards} ${t("plaati", "boards", "плит", "plātnes")} = ${fmt(pack.m2)} m²)` : `${t("Pakke", "Packs", "Упаковок", "Iepakojumi")} (~${fmt(product.packM3 ?? LOGISTICS.packM3, 2)} m³)`, q && Number.isFinite(q.packs) ? String(q.packs) : "…"],
    [`${t("Plaate", "Boards", "Плит", "Plātnes")} (${product.sheetMm ?? "1000 × 1200"} mm)`, q?.sheets ? String(q.sheets) : "…"],
  ];

  return (
    <div className="space-y-8">
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="min-w-0 space-y-6">
        <section className="rounded-sm border-2 border-border bg-card p-4">
          <h2 className="mb-3 text-xl font-black uppercase">{t("1. Maja mõõdud", "1. House dimensions", "1. Размеры дома", "1. Mājas izmēri")}</h2>
          <div className="grid grid-cols-3 gap-3">
            <NumberField label={t("Pikkus", "Length", "Длина", "Garums")} value={dims.length} step={0.5} unit="m" onChange={setDim("length")} />
            <NumberField label={t("Laius", "Width", "Ширина", "Platums")} value={dims.width} step={0.5} unit="m" onChange={setDim("width")} />
            <NumberField label={t("Seina kõrgus", "Wall height", "Высота стены", "Sienas augstums")} value={dims.height} step={0.1} unit="m" onChange={setDim("height")} />
          </div>
          <fieldset className="mt-4">
            <legend className="mb-2 text-sm font-semibold">{t("Soojustatavad seinad", "Walls to insulate", "Утепляемые стены", "Siltināmās sienas")}</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {WALLS.map((w) => (
                <label key={w.id} className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-sm border-2 px-3 py-2 ${walls[w.id] ? "border-primary bg-primary/10" : "border-border"}`}>
                  <input type="checkbox" checked={walls[w.id]} onChange={() => toggleWall(w.id)} className="h-5 w-5 shrink-0 accent-[var(--primary)]" />
                  <span className="min-w-0"><span className="block font-bold">{wallTx(w.id, props.lang).label}</span><span className="block text-xs text-muted-foreground">{fmt(dims[w.side])} m</span></span>
                </label>
              ))}
            </div>
          </fieldset>
          <p className="mt-2 text-sm text-muted-foreground">{t("Valitud seinad kokku", "Selected walls total", "Выбранные стены всего", "Izvēlētās sienas kopā")} ≈ <b className="text-foreground">{fmt(gross, 0)} m²</b> ({t("ilma viiludeta", "without gables", "без фронтонов", "bez frontoniem")}).</p>
          <div className="mt-4">
            <label htmlFor="simple-window-pct" className="text-sm font-semibold">{t("Akende ja uste osa fassaadist", "Windows and doors share of facade", "Доля окон и дверей на фасаде", "Logu un durvju daļa fasādē")}</label>
            <div className="mt-1 flex items-center gap-3">
              <input id="simple-window-pct" type="range" min={0} max={50} step={1} value={props.windowPct} onChange={(e) => props.onWindowPct(Number(e.target.value))} className="w-full accent-primary" />
              <span className="w-16 shrink-0 text-right text-lg font-black tabular-nums">{props.windowPct}%</span>
            </div>
            <p className="text-xs text-muted-foreground">{t("Kui ei tea, jäta 15%.", "If unsure, leave 15%.", "Если не знаете, оставьте 15%.", "Ja nezināt, atstājiet 15%.")} ≈ {fmt(windowShareArea(gross, props.windowPct), 0)} m² {t("aknaid ja uksi jääb soojustusest välja.", "of windows and doors are left out.", "окон и дверей не утепляется.", "logu un durvju netiek siltināti.")}</p>
          </div>
        </section>

        <section className="rounded-sm border-2 border-border bg-card p-4">
          <h2 className="mb-3 text-xl font-black uppercase">{t("2. Soojustus", "2. Insulation", "2. Утепление", "2. Siltinājums")}</h2>
          <div className="mb-3 grid gap-3 sm:grid-cols-2">
            <div className="min-w-0">
              <NumberField label={t("Soojustatav pind", "Area to insulate", "Утепляемая площадь", "Siltināmā platība")} value={props.areaOverride ?? (Number.isFinite(q?.area) ? Math.round((q?.area ?? 0) * 10) / 10 : 0)} step={0.1} unit="m²" onChange={(v) => props.onArea(v)} />
              <p className="mt-1 text-xs text-muted-foreground">{props.areaOverride != null
                ? <>{t("Käsitsi sisestatud.", "Entered manually.", "Введено вручную.", "Ievadīts manuāli.")} <button type="button" onClick={() => props.onArea(null)} className="font-bold text-accent underline">{t("Arvuta mõõtudest", "Calculate from dimensions", "Рассчитать по размерам", "Aprēķināt no izmēriem")}</button></>
                : t("Arvutatud mõõtudest; võid ise muuta.", "Calculated from dimensions; you can change it.", "Рассчитано по размерам; можно изменить.", "Aprēķināts no izmēriem; varat mainīt.")}</p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label htmlFor="simple-eps" className="flex min-w-0 flex-col gap-1 text-sm font-semibold">
              EPS
              <select id="simple-eps" value={props.boardId} onChange={(e) => props.onProduct(e.target.value)} className={selectCls}>
                {EPS_PRODUCTS.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </label>
            <ThicknessSelect id="simple-mm" label={t("Plaadi paksus", "Board thickness", "Толщина плиты", "Plātnes biezums")} value={props.mm} onChange={props.onMm} sizes={sizesOf(props.boardId)} />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{product.sheetMm ? `${t("Plaat", "Board", "Плита", "Plātne")} ${product.sheetMm} mm` : ""}{pack ? ` · ${t("pakis", "per pack", "в упаковке", "iepakojumā")} ${pack.boards} ${t("plaati", "boards", "плит", "plātnes")} = ${fmt(pack.m2)} m²` : ""}</p>
        </section>
      </div>

      <aside className="min-w-0 space-y-4 lg:sticky lg:top-4 lg:self-start" aria-live="polite">
        <div className="rounded-sm border-2 border-primary bg-card p-4">
          <div className="flex items-start justify-between gap-2">
            <p className="shrink-0 text-sm font-bold uppercase text-muted-foreground">{t("Kogus", "Quantity", "Количество", "Daudzums")}</p>
            <span title={`${name} · ${props.mm} mm`} className="min-w-0 rounded-sm bg-muted px-2 py-1 text-right text-sm font-bold leading-tight text-muted-foreground">{name}</span>
          </div>
          <p className="text-5xl font-black tabular-nums">{props.mm} <span className="text-2xl">mm</span></p>
          {!ready && props.calculator && <p className="mt-2 text-sm text-muted-foreground">{props.error ? t("Arvutus ei vastanud — proovi uuesti", "Calculation did not respond — try again", "Расчёт не ответил — попробуйте снова", "Aprēķins neatbildēja — mēģiniet vēlreiz") : t("Arvutan…", "Calculating…", "Считаю…", "Aprēķinu…")}</p>}
          <dl className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-2 border-t-2 border-border pt-3 text-base">
            {rows.filter((_, i) => i !== 0 && i !== 3).map(([k, v]) => (
              <div key={k} className="contents"><dt className="text-muted-foreground">{k}</dt><dd className="text-right font-bold tabular-nums">{ready ? v : "…"}</dd></div>
            ))}
            <dt className="text-muted-foreground">{t("Poolhaagiseid", "Semi-trailers", "Полуприцепов", "Puspiekabes")}</dt>
            <dd className="text-right font-bold tabular-nums">{fmt(ready ? q?.trucks : NaN, 2)}</dd>
          </dl>
          <p className="mt-3 text-xs text-muted-foreground">{t("Pakkide ja plaatide arv on planeerimiseks — müük kinnitab täpse arvu.", "Pack and board counts are for planning — sales confirms the exact number.", "Число упаковок и плит — для планирования; точное число подтвердит отдел продаж.", "Iepakojumu un plātņu skaits ir plānošanai — precīzu skaitu apstiprina pārdošana.")}</p>
          <button type="button" disabled={!ready} onClick={() => saveImage(`${name} ${props.mm} mm`, wallSummary(dims, walls, props.windowPct, props.lang), rows, `${t("Pikkus", "Length", "Длина", "Garums")} ${fmt(dims.length)} m · ${t("laius", "width", "ширина", "platums")} ${fmt(dims.width)} m · ${t("kõrgus", "height", "высота", "augstums")} ${fmt(dims.height)} m · ${t("aknad", "windows", "окна", "logi")} ${props.windowPct}%`)}
            className="mt-3 h-12 w-full rounded-sm border-2 border-primary text-base font-black uppercase text-primary hover:bg-primary/10 disabled:opacity-50">{t("Salvesta pildina", "Save as image", "Сохранить как изображение", "Saglabāt kā attēlu")}</button>
        </div>
        <button type="button" onClick={props.onQuote} disabled={!ready} className="h-16 w-full rounded-sm bg-primary text-lg font-black uppercase text-primary-foreground disabled:opacity-50">{t("Küsi hinnapakkumist", "Request a quote", "Запросить предложение", "Pieprasīt piedāvājumu")}</button>
        <a href={`tel:${SALES_PHONE.replace(/\s/g, "")}`} className="block h-14 rounded-sm border-2 border-foreground text-center text-lg font-black leading-[3.25rem]">{t("Helista", "Call", "Позвонить", "Zvanīt")} {SALES_PHONE}</a>
        <button type="button" onClick={props.onDetail} className="w-full text-left text-sm font-bold text-accent underline">{t("Detailne hoone kalkulaator", "Detailed building calculator", "Подробный калькулятор здания", "Detalizēts ēkas kalkulators")} →</button>
      </aside>
    </div>
    {props.calculator && <QuantityComparison calculator={props.calculator} layers={props.layers} geometry={props.geometry} targetU={props.targetU} mm={props.mm} key={props.boardId} t={t} sizes={sizesOf(props.boardId)} name={name} />}
    </div>
  );
}

/** One column: the same house at another thickness (server-calculated). */
function useColumn(calculator: Calculator, layers: Layer[], geometry: Geometry, targetU: number, mm: number) {
  const input = useMemo(() => ({ part: "wall" as const, layers: layers.map((l) => (materialById(l.materialId).insulation ? { ...l, mm } : l)), geometry, targetU }), [layers, geometry, targetU, mm]);
  return useRemote(calculator.layers, input);
}

function Column({ calculator, layers, geometry, targetU, mm, onMm, idx, sizes, t }: { t: Tx; calculator: Calculator; layers: Layer[]; geometry: Geometry; targetU: number; mm: number; onMm: (mm: number) => void; idx: number; sizes: number[] }) {
  const r = useColumn(calculator, layers, geometry, targetU, mm);
  const q = r.fresh ? r.data?.quantities : undefined;
  const dd = "flex justify-between gap-2 border-t border-border py-2 tabular-nums";
  return (
    <div className="min-w-0 rounded-sm border-2 border-border p-3">
      <ThicknessSelect id={`cmp-mm-${idx}`} label={`${t("Paksus", "Thickness", "Толщина", "Biezums")} ${idx + 1}`} value={mm} onChange={onMm} sizes={sizes} />
      <dl className="mt-3 text-sm">
        <div className={dd}><dt className="text-muted-foreground">EPS (+5%)</dt><dd className="font-bold">{fmt(q?.insulationM3)} m³</dd></div>
        <div className={dd}><dt className="text-muted-foreground">{t("Pakke", "Packs", "Упаковок", "Iepakojumi")}</dt><dd className="font-bold">{q && Number.isFinite(q.packs) ? q.packs : "…"}</dd></div>
        <div className={dd}><dt className="text-muted-foreground">{t("Plaate", "Boards", "Плит", "Plātnes")}</dt><dd className="font-bold">{q?.sheets ?? "…"}</dd></div>
        <div className={dd}><dt className="text-muted-foreground">{t("Poolhaagiseid", "Semi-trailers", "Полуприцепов", "Puspiekabes")}</dt><dd className="font-bold">{fmt(q?.trucks, 2)}</dd></div>
      </dl>
    </div>
  );
}

/** Quantities for the same house at four thicknesses picked by the visitor. */
function QuantityComparison(props: { calculator: Calculator; layers: Layer[]; geometry: Geometry; targetU: number; mm: number; sizes: number[]; name: string; t: Tx }) {
  const t = props.t;
  const [mms, setMms] = useState<number[]>(() => props.sizes.slice(-4));
  return (
    <section className="rounded-sm border-2 border-border bg-card p-4" aria-live="polite">
      <h2 className="text-xl font-black uppercase">{t("Võrdle koguseid", "Compare quantities", "Сравнить количества", "Salīdzināt daudzumus")}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{props.name}: {t("sama maja ja samad seinad, eri paksusega plaadid. Plaatide arv sõltub pinnast, pakkide arv paksusest.", "same house and walls, different board thicknesses. Board count depends on area, pack count on thickness.", "тот же дом и стены, плиты разной толщины. Число плит зависит от площади, упаковок — от толщины.", "tā pati māja un sienas, dažāda biezuma plātnes. Plātņu skaits atkarīgs no platības, iepakojumu — no biezuma.")}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {mms.map((mm, i) => (
          <Column key={i} idx={i} sizes={props.sizes} calculator={props.calculator} layers={props.layers} geometry={props.geometry} targetU={props.targetU} mm={mm} t={t} onMm={(v) => setMms((s) => s.map((x, j) => (j === i ? v : x)))} />
        ))}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">{t("Pakkide ja plaatide arv tootja deklareeritud pakendi järgi, 5% kadu. Hind ei ole võrdluses — küsi pakkumist.", "Pack and board counts follow the declared packaging, 5% waste. Prices are not compared — request a quote.", "Число упаковок и плит по заявленной упаковке, 5% отходов. Цены не сравниваются — запросите предложение.", "Iepakojumu un plātņu skaits pēc deklarētā iepakojuma, 5% zudumi. Cenas netiek salīdzinātas — pieprasiet piedāvājumu.")}</p>
    </section>
  );
}
