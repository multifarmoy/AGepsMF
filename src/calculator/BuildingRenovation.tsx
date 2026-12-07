import { useEffect, useState } from "react";
import { MATERIALS, materialById } from "./data";
import { Button, NumberField } from "./controls";
import type { BuildingData, BuildingLookup } from "./building";
import type { ReportInput } from "./report";
import { useRemote, type Calculator, type Geometry, type RenovationResult } from "./calc";
import { WindowPhotos } from "./WindowPhotos";
import { buildingOpeningArea, windowShareArea, rectangleSides, rectangularWalls, selectedWallLength, type WallSegment } from "./geometry";
import type { AnalysePhoto, WindowEstimate } from "./windows";
import { makeTx, type CalcLang } from "./SimpleEstimate";

const WALL_TX: Record<string, [string, string, string, string]> = {
  front: ["Esisein", "Front", "Передняя", "Priekšējā"],
  back: ["Tagasein", "Back", "Задняя", "Aizmugurējā"],
  left: ["Vasak", "Left", "Левая", "Kreisā"],
  right: ["Parem", "Right", "Правая", "Labā"],
};

const fmt = (v: number, d = 2) => (Number.isFinite(v) ? v.toLocaleString("et-EE", { maximumFractionDigits: d, minimumFractionDigits: d }) : "…");
const PENDING: RenovationResult = { area: NaN, beforeU: NaN, afterU: NaN, beforeKw: NaN, afterKw: NaN, savedKw: NaN, savedPercent: NaN };
const eps = MATERIALS.filter((m) => m.brand === "Estplast");
const inputClass = "h-12 w-full min-w-0 rounded-sm border-2 border-border bg-background px-3 font-bold";
const modelLabel = (value: boolean | null) => value === null ? "Kontrollimata" : value ? "Kinnitatud" : "Kontrollitud: puudub";
const buildingChoiceLabel = (b: BuildingData) => [b.address, b.name, b.ehrCode ? `EHR ${b.ehrCode}` : "EHR puudub", b.footprintArea === null ? null : `${fmt(b.footprintArea, 1)} m²`].filter(Boolean).join(" · ");

/** Whole-building heat loss. The facade EPS comes from the wall layers (one picker for the whole page). */
export function BuildingRenovation({ calculate, lookup, onGeometry, eps: wallEps, onSummary, onSnapshot, onReport, onWindows, analysePhoto, streetViewKey, initialDims, wallU, lang }: { lang?: CalcLang; calculate?: Calculator["renovation"]; lookup?: BuildingLookup; onGeometry: (patch: Partial<Geometry>) => void; eps: { materialId: string; mm: number } | null; onSummary: (text: string) => void; onSnapshot?: (snapshot: Record<string, unknown> | null) => void; onReport?: (report: ReportInput | null) => void; onWindows?: (windows: WindowEstimate[]) => void; analysePhoto?: AnalysePhoto; streetViewKey?: string; initialDims?: { length: number; width: number; height: number }; wallU: number }) {
  const tx = makeTx(lang);
  const wallL = (w: WallSegment) => { const r = WALL_TX[w.id]; return r ? tx(...r) : w.label; };
  const startDims = initialDims ?? { length: 10, width: 8, height: 5.5 };
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState<BuildingData[]>([]);
  const [building, setBuilding] = useState<BuildingData | null>(null);
  const enabled = true;
  const renovation = true;
  const [shape, setShape] = useState({ perimeter: 2 * (startDims.length + startDims.width), height: startDims.height, roof: startDims.length * startDims.width, floor: startDims.length * startDims.width, returns: 0 });
  const [enteredWindowArea, setEnteredWindowArea] = useState<number | null>(null);
  const [enteredWindowPercent, setEnteredWindowPercent] = useState<number | null>(null);
  const [wallMode, setWallMode] = useState<"four" | "perimeter" | "segments">("four");
  const [walls, setWalls] = useState<WallSegment[]>(() => rectangularWalls(startDims.length, startDims.width));
  const [segments] = useState<WallSegment[]>([{ id: "segment-1", label: "Tagasein", length: startDims.length, included: true }]);
  const [spec, setSpec] = useState({ materialId: "epsSilver", mm: 200, oldWindowU: 2.7, newWindowU: 1, roofBefore: 0.6, roofAfter: 0.6, floorBefore: 0.5, floorAfter: 0.5, groundFactor: 0.5, indoor: 21, winter: -3 });
  const [changeWindows, setChangeWindows] = useState(true);
  const [doRoof, setDoRoof] = useState(false);
  const [doFloor, setDoFloor] = useState(false);
  const [photoEvidence, setPhotoEvidence] = useState<{ windows: WindowEstimate[]; source: string; area: number } | null>(null);
  // Follow the wall layers' EPS; the house calculation knows Estplast EPS only.
  useEffect(() => {
    if (wallEps && eps.some((m) => m.id === wallEps.materialId)) setSpec((s) => (s.materialId === wallEps.materialId && s.mm === wallEps.mm ? s : { ...s, materialId: wallEps.materialId, mm: wallEps.mm }));
  }, [wallEps?.materialId, wallEps?.mm]);
  const material = materialById(spec.materialId);
  const editableWalls = wallMode === "segments" ? segments : walls;
  const wallLength = wallMode === "perimeter" ? shape.perimeter : selectedWallLength(editableWalls);
  const wallScope = wallMode === "perimeter"
    ? `Kogu hoone perimeeter ${fmt(shape.perimeter, 1)} m`
    : editableWalls.filter((wall) => wall.included && wall.length > 0).map((wall) => `${wall.label} ${fmt(wall.length, 1)} m`).join(", ") || "Seinu pole valitud";
  const grossWall = wallLength * shape.height;
  const windowArea = enteredWindowPercent === null ? buildingOpeningArea(grossWall, enteredWindowArea) : windowShareArea(grossWall, enteredWindowPercent);
  const windowPercent = enteredWindowPercent ?? (enteredWindowArea === null ? 12 : grossWall > 0 ? windowArea / grossWall * 100 : 0);
  function editOpenings(value: string, unit: "area" | "percent") {
    const number = Number(value);
    if (value !== "" && !Number.isFinite(number)) return;
    const entered = value === "" ? null : Math.max(0, number);
    setEnteredWindowArea(unit === "area" ? entered : null);
    setEnteredWindowPercent(unit === "percent" ? entered : null);
    setPhotoEvidence(null);
    onWindows?.([]);
  }
  const openingsValid = wallLength > 0 && windowArea <= grossWall;
  const netWall = Math.max(0, grossWall - windowArea) + shape.returns;
  const afterWindowU = changeWindows ? spec.newWindowU : spec.oldWindowU;
  // The estimate is worked out on the server; only fresh answers feed the summary, snapshot and report.
  const remote = useRemote(calculate, enabled && openingsValid ? {
    wall: { area: netWall, beforeU: wallU, materialId: spec.materialId, mm: spec.mm },
    others: [
      { area: windowArea, beforeU: spec.oldWindowU, afterU: afterWindowU },
      { area: shape.roof, beforeU: spec.roofBefore, afterU: doRoof ? spec.roofAfter : spec.roofBefore },
      { area: shape.floor, beforeU: spec.floorBefore, afterU: doFloor ? spec.floorAfter : spec.floorBefore, temperatureFactor: spec.groundFactor },
    ],
    indoor: spec.indoor, winter: spec.winter,
  } : null);
  const ready = remote.fresh && remote.data !== null;
  const afterWallU = remote.data?.afterWallU ?? NaN;
  const estimate = remote.data?.estimate ?? PENDING;
  const dT = Math.max(0, spec.indoor - spec.winter);
  const setShapeField = (key: keyof typeof shape) => (v: number) => setShape((s) => ({ ...s, [key]: v }));
  const setSpecField = (key: keyof Omit<typeof spec, "materialId">) => (v: number) => setSpec((s) => ({ ...s, [key]: v }));

  useEffect(() => {
    onSnapshot?.(enabled && openingsValid && ready ? { building, renovation, shape: { ...shape, windows: windowArea }, wallMode, walls, segments, wallLength, wallScope, spec, changeWindows, material, afterWallU, afterWindowU, photoEvidence, estimate, assumptions: "User-supplied winter temperature and existing U-values; excludes ventilation, air leakage and thermal bridges. Only selected walls receive EPS; other envelope surfaces remain unchanged." } : null);
  }, [enabled, openingsValid, ready, building, renovation, shape, windowArea, wallMode, walls, segments, wallLength, wallScope, spec, changeWindows, material, afterWallU, afterWindowU, estimate, onSnapshot, photoEvidence]);

  useEffect(() => {
    if (!enabled || !openingsValid) return;
    onGeometry({ grossArea: grossWall + shape.returns, perimeter: shape.perimeter, openingArea: windowArea, balconies: 0 });
  }, [enabled, openingsValid, grossWall, shape.returns, shape.perimeter, windowArea, onGeometry]);

  useEffect(() => {
    onSummary(enabled && openingsValid && ready ? [
      `Hoone: ${building?.address ?? "Käsitsi sisestatud"}`,
      building ? `EHR: ${building.ehrCode ?? "puudub"}; allikas: ${building.sourceUrl}` : "Mõõdud ja U-arvud: kasutaja eeldused",
      `Hoone välispiirete keskmine U: ${renovation ? fmt(estimate.beforeU, 3) + " → " : ""}${fmt(estimate.afterU, 3)} W/m²K`,
      `Soojustatavad seinad: ${wallScope}`,
      `Fassaad: ${material.name} ${spec.mm} mm, λD ${material.lambda}; aknad ${windowArea} m², Uw ${afterWindowU}`,
      `Soojakadu: ${renovation ? fmt(estimate.beforeKw) + " → " : ""}${fmt(estimate.afterKw)} kW (sise ${spec.indoor} °C, talve mediaan ${spec.winter} °C — kasutaja eeldus)`,
      renovation ? `Säästetud võimsus: ${fmt(estimate.savedKw)} kW (${fmt(estimate.savedPercent, 1)}%)` : "",
      "Lihtsustatud ülekandesoojuskadu; ventilatsioon, õhulekked, külmasillad ja küttesüsteemi kasutegur ei sisaldu.",
    ].filter(Boolean).join("\n") : "");
  }, [enabled, openingsValid, ready, building, renovation, estimate.beforeU, estimate.afterU, estimate.beforeKw, estimate.afterKw, estimate.savedKw, estimate.savedPercent, material.name, material.lambda, spec.mm, spec.indoor, spec.winter, windowArea, afterWindowU, wallScope, onSummary]);

  async function search() {
    if (!lookup || query.trim().length < 3) return;
    setBusy(true); setError(""); setResults([]);
    try {
      const response = await lookup(query.trim());
      setResults(response.buildings); setError(response.error ?? "");
      if (response.buildings.length === 1 && response.buildings[0]) selectBuilding(response.buildings[0]);
    }
    catch { setError(tx("Hooneotsing ebaõnnestus. Proovi uuesti.", "Building search failed. Try again.", "Поиск здания не удался. Попробуйте снова.", "Ēkas meklēšana neizdevās. Mēģiniet vēlreiz.")); }
    finally { setBusy(false); }
  }

  function selectBuilding(b: BuildingData) {
    setPhotoEvidence(null);
    setEnteredWindowArea(null);
    setEnteredWindowPercent(null);
    onWindows?.([]);
    setBuilding(b);
    // The registry gives the true polygon perimeter, including L/T-shaped houses; do not invent four rectangle sides.
    setWallMode("perimeter");
    const sides = b.perimeter !== null && b.footprintArea !== null ? rectangleSides(b.perimeter, b.footprintArea) : null;
    if (sides) setWalls(rectangularWalls(sides.length, sides.width));
    setShape((s) => ({ ...s, perimeter: b.perimeter === null ? s.perimeter : Math.round(b.perimeter * 10) / 10, height: b.height ?? s.height, roof: b.footprintArea === null ? s.roof : Math.round(b.footprintArea * 10) / 10, floor: b.footprintArea === null ? s.floor : Math.round(b.footprintArea * 10) / 10 }));
    onGeometry({ ...(b.perimeter !== null ? { perimeter: b.perimeter } : {}), ...(b.perimeter !== null && b.height !== null ? { grossArea: b.perimeter * b.height } : {}) });
  }

  useEffect(() => {
    if (!onReport) return;
    if (!enabled || !openingsValid || !ready) { onReport(null); return; }
    onReport({
      date: new Date().toISOString().slice(0, 10), address: building?.address ?? "Käsitsi sisestatud hoone", ehrCode: building?.ehrCode ?? null, sourceUrl: building?.sourceUrl ?? null,
      fetchedAt: building ? new Date(building.fetchedAt).toLocaleDateString("et-EE") : null,
      lod2: building ? modelLabel(building.hasLod2) : "—", bim: building ? modelLabel(building.hasBim) : "—",
      renovation, material, mm: spec.mm, wallU: { before: wallU, after: afterWallU },
      windowU: { before: spec.oldWindowU, after: afterWindowU, changed: changeWindows },
      areas: { netWall, windows: windowArea, roof: shape.roof, floor: shape.floor, returns: shape.returns },
      wallScope,
      indoor: spec.indoor, winter: spec.winter, groundFactor: spec.groundFactor, estimate,
      ...(photoEvidence ? { photoEvidence: `${photoEvidence.source}; kasutaja kinnitatud fotohinnang ${photoEvidence.area.toFixed(2)} m² (${photoEvidence.windows.length} ava).` } : {}),
    });
  }, [onReport, enabled, openingsValid, ready, building, material, spec, wallU, afterWallU, afterWindowU, changeWindows, netWall, shape, windowArea, wallScope, estimate, photoEvidence]);

  return <section className="border-b-2 border-border pb-6">
    <div className="mb-4"><p className="text-xs font-bold uppercase text-accent">{tx("Samm 1 · hoone", "Step 1 · building", "Шаг 1 · здание", "1. solis · ēka")}</p><h2 className="mt-1 text-2xl uppercase sm:text-3xl">{tx("HOONE MÕÕDUD JA SOOJAPIDAVUSE HINNANG", "BUILDING SIZE AND THERMAL ESTIMATE", "РАЗМЕРЫ ЗДАНИЯ И ОЦЕНКА ТЕПЛОЗАЩИТЫ", "ĒKAS IZMĒRI UN SILTUMNOTURĪBAS NOVĒRTĒJUMS")}</h2></div>
    <form onSubmit={(e) => { e.preventDefault(); void search(); }} className="flex flex-wrap items-end gap-2">
      <label className="min-w-0 flex-1 text-sm font-bold">{tx("Hoone aadress või EHR kood", "Building address or EHR code", "Адрес здания или код EHR", "Ēkas adrese vai EHR kods")}<input aria-label={tx("Hoone aadress või EHR kood", "Building address or EHR code", "Адрес здания или код EHR", "Ēkas adrese vai EHR kods")} value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Tiigi 1, Maardu ${tx("või", "or", "или", "vai")} 120216289`} className={`${inputClass} mt-1`} /></label>
      <Button type="submit" disabled={busy || !lookup || query.trim().length < 3} className="bg-primary text-primary-foreground">{busy ? tx("Otsin…", "Searching…", "Ищу…", "Meklēju…") : tx("Otsi hoonet", "Find building", "Найти здание", "Meklēt ēku")}</Button>
    </form>
    <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground"><b className="text-foreground">{tx("Miks aadress või EHR kood?", "Why an address or EHR code?", "Зачем адрес или код EHR?", "Kāpēc adrese vai EHR kods?")}</b> {tx("Automaatne hoone mõõtude sisestamine  — ei pea jooniseid otsima ega mõõdulindiga ümber maja käima.", "Building sizes are filled in automatically — no need to look for drawings or walk around the house with a tape measure.", "Размеры здания вводятся автоматически — не нужно искать чертежи или обходить дом с рулеткой.", "Ēkas izmēri tiek ievadīti automātiski — nav jāmeklē rasējumi vai jāstaigā ap māju ar mērlenti.")}{"\n"}</p>
    {!lookup && <p className="mt-2 text-sm text-muted-foreground">{tx("Aadressiotsing pole ühendatud. Hoone arvutuseks saab mõõdud sisestada käsitsi.", "Address search is not connected. Enter the sizes by hand.", "Поиск по адресу не подключён. Введите размеры вручную.", "Adrešu meklēšana nav pieslēgta. Ievadiet izmērus manuāli.")}</p>}
    {error && <p role="alert" className="mt-3 font-semibold">{error}</p>}
    {results.length > 1 && <div className="mt-4 rounded-sm border-2 border-border bg-card p-4">
      <p className="mb-2 text-sm text-muted-foreground">{tx("Sellel aadressil on mitu hoonet — vali õige hoone.", "There are several buildings at this address — pick the right one.", "По этому адресу несколько зданий — выберите нужное.", "Šajā adresē ir vairākas ēkas — izvēlieties pareizo.")}</p>
      <label className="block text-sm font-bold">{tx("Vali hoone", "Choose building", "Выберите здание", "Izvēlieties ēku")}<select aria-label={tx("Vali hoone", "Choose building", "Выберите здание", "Izvēlieties ēku")} disabled={busy} value={building && results.some((b) => b.id === building.id) ? building.id : ""} onChange={(e) => { const selected = results.find((b) => b.id === e.target.value); if (selected) selectBuilding(selected); }} className={`${inputClass} mt-1`}>
        <option value="">{tx("Vali hoone…", "Choose building…", "Выберите здание…", "Izvēlieties ēku…")}</option>
        {results.map((b) => <option key={b.id} value={b.id}>{buildingChoiceLabel(b)}</option>)}
      </select></label>
    </div>}
    {building && <div className="mt-4 border-l-4 border-primary bg-muted/40 p-4">
      <h3 className="text-lg">{building.address}</h3>
      {(building.name || building.built) && <p className="mt-1 text-sm font-bold">{building.name}{building.name && building.built ? " · " : ""}{building.built ?? ""}</p>}
      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-sm sm:grid-cols-4">
        <dt>EHR</dt><dd className="font-bold">{building.ehrCode ?? "Puudub"}</dd>
        <dt>{tx("Hoonealune pind", "Footprint", "Площадь застройки", "Apbūves laukums")}</dt><dd className="font-bold">{building.footprintArea === null ? "Puudub" : `${fmt(building.footprintArea, 1)} m²`}</dd>
        <dt>{tx("Perimeeter", "Perimeter", "Периметр", "Perimetrs")}</dt><dd className="font-bold">{building.perimeter === null ? "Puudub" : `${fmt(building.perimeter, 1)} m`}</dd>
        <dt>{tx("Kõrgus", "Height", "Высота", "Augstums")} {building.sourceUrl.includes("ehr.ee") ? "(EHR)" : "(ETAK)"}</dt><dd className="font-bold">{building.height === null ? "Puudub" : `${fmt(building.height, 1)} m`}</dd>
        <dt>LOD2 / 3D</dt><dd className="font-bold">{modelLabel(building.hasLod2)}</dd>
        <dt>BIM</dt><dd className="font-bold">{modelLabel(building.hasBim)}</dd>
      </dl>
      <p className="mt-3 text-xs text-muted-foreground">{building.sourceUrl.includes("ehr.ee") ? "Ehitisregister · EHR" : "Maa- ja Ruumiamet · In-ADS / ETAK"} · {tx("päritud", "retrieved", "получено", "iegūts")} {new Date(building.fetchedAt).toLocaleDateString("et-EE")}. <a href={building.sourceUrl} target="_blank" rel="noreferrer" className="text-accent underline">{tx("Allikas", "Source", "Источник", "Avots")}</a></p>
      <p className="mt-2 text-xs text-muted-foreground">{tx("Kõrgus ei pruugi võrduda soojustatava seina kõrgusega. Katuse ja põranda algpind = hoonealune pind; katuse kalle, aknad, rõdud ja U-arvud vajavad kinnitamist. LOD2/BIM kontrollimata ei tähenda puudumist.", "Height may differ from the wall height to insulate. Roof and floor start from the footprint; roof pitch, windows, balconies and U-values need confirming. Unchecked LOD2/BIM does not mean missing.", "Высота может отличаться от высоты утепляемой стены. Крыша и пол = площадь застройки; уклон крыши, окна, балконы и U-значения нужно подтвердить. Непроверенный LOD2/BIM не означает отсутствие.", "Augstums var atšķirties no siltināmās sienas augstuma. Jumts un grīda = apbūves laukums; jumta slīpums, logi, balkoni un U-vērtības jāapstiprina. Nepārbaudīts LOD2/BIM nenozīmē, ka tā nav.")}</p>
    </div>}
    {enabled && <WindowPhotos lang={lang} imagery={building?.imagery} analyse={analysePhoto} streetViewKey={streetViewKey} onApply={(area, windows, source) => { setEnteredWindowArea(area); setEnteredWindowPercent(null); setPhotoEvidence({ windows, source, area }); onWindows?.(windows); }} />}
    {enabled && <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="min-w-0 space-y-5">
        <fieldset className="rounded-sm border-2 border-border bg-card p-4"><legend className="px-2 text-sm font-bold uppercase text-accent">{tx("Soojustatavad seinad", "Walls to insulate", "Утепляемые стены", "Siltināmās sienas")}</legend>
          <p className="text-sm text-muted-foreground">{wallMode === "perimeter" ? tx("Arvutan hoone perimeetri järgi (sobib ka L- või T-kujulisele majale). Seina muutmine lülitab tagasi seinapõhisele arvutusele.", "Calculating from the building perimeter (works for L- or T-shaped houses too). Editing a wall switches back to per-wall calculation.", "Расчёт по периметру здания (подходит и для Г- или Т-образного дома). Изменение стены вернёт расчёт по стенам.", "Aprēķins pēc ēkas perimetra (der arī L vai T formas mājai). Sienas maiņa atgriež aprēķinu pa sienām.") : tx("Kõik neli seina on vaikimisi valitud. Eemalda linnuke seinalt, mida ei soojusta, või sisesta hoone perimeeter.", "All four walls are selected by default. Untick a wall you will not insulate, or enter the building perimeter.", "Все четыре стены выбраны по умолчанию. Снимите галочку со стены, которую не утепляете, или введите периметр здания.", "Visas četras sienas ir izvēlētas pēc noklusējuma. Noņemiet atzīmi no sienas, ko nesiltināsiet, vai ievadiet ēkas perimetru.")}</p>
          <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-5">{walls.map((wall, index) => <div key={wall.id} className={`min-w-0 rounded-sm border p-3 ${wallMode === "perimeter" ? "border-border opacity-60" : "border-border"}`}>
            <label className="mb-2 grid h-10 grid-cols-[auto_minmax(0,1fr)] items-start gap-2 text-sm font-bold"><input type="checkbox" aria-label={`${wallL(wall)}: ${tx("soojustan", "insulate", "утепляю", "siltinu")}`} checked={wall.included} onChange={(e) => { setWallMode("four"); setWalls((items) => items.map((item, i) => i === index ? { ...item, included: e.target.checked } : item)); }} className="h-5 w-5 shrink-0 accent-[var(--primary)]" /><span className="min-w-0">{wallL(wall)}</span></label>
            <NumberField hideLabel label={`${wallL(wall)} ${tx("pikkus", "length", "длина", "garums")}`} value={wall.length} onChange={(length) => { setWallMode("four"); setWalls((items) => items.map((item, i) => i === index ? { ...item, length } : item)); }} min={0} step={0.1} unit="m" />
          </div>)}
            <div className={`min-w-0 rounded-sm border p-3 ${wallMode === "perimeter" ? "border-primary" : "border-dashed border-border"}`}>
              <p className="mb-2 h-10 text-sm font-bold">{tx("Hoone", "Building", "Периметр", "Ēkas")}<br />{tx("perimeeter", "perimeter", "здания", "perimetrs")}</p>
              <NumberField hideLabel label={tx("Hoone perimeeter", "Building perimeter", "Периметр здания", "Ēkas perimetrs")} value={wallMode === "perimeter" ? shape.perimeter : Math.round(walls.reduce((t, w) => t + w.length, 0) * 10) / 10} onChange={(v) => { setWallMode("perimeter"); setShapeField("perimeter")(v); }} min={0.1} step={0.1} unit="m" />
            </div>
          </div>
          <p className="mt-4 text-sm">{tx("Soojustatav pikkus", "Length to insulate", "Утепляемая длина", "Siltināmais garums")}: <b>{fmt(wallLength, 1)} m</b> × {tx("kõrgus", "height", "высота", "augstums")} {fmt(shape.height, 1)} m = <b>{fmt(grossWall, 1)} m²</b> {tx("enne avade mahaarvamist.", "before deducting openings.", "до вычета проёмов.", "pirms atveru atskaitīšanas.")}</p>
        </fieldset>
        <fieldset><legend className="mb-3 text-sm font-bold uppercase text-accent">{tx("Välispiirete pindalad", "Envelope areas", "Площади ограждающих конструкций", "Norobežojošo konstrukciju platības")}</legend><div className="grid gap-3 sm:grid-cols-2">
          {<div className="rounded-sm bg-muted/40 p-3 text-sm"><span className="text-muted-foreground">{tx("Valitud seinte kogupikkus", "Selected walls total length", "Общая длина выбранных стен", "Izvēlēto sienu kopgarums")}</span><p className="mt-1 text-xl font-black">{fmt(wallLength, 1)} m</p></div>}
          <NumberField label={tx("Soojustatava seina kõrgus", "Height of wall to insulate", "Высота утепляемой стены", "Siltināmās sienas augstums")} value={shape.height} onChange={setShapeField("height")} step={0.1} unit="m" />
          <div className="flex min-w-0 flex-col gap-1 text-sm font-semibold"><span>{tx("Avatäidete pind või %", "Window and door area or %", "Площадь проёмов или %", "Logu un durvju platība vai %")}</span><div className="grid h-12 min-w-0 grid-cols-2 divide-x-2 divide-border rounded-sm border-2 border-border bg-background">
            <label className="flex min-w-0 items-center gap-1 px-2"><input aria-label={tx("Avatäidete pind m²", "Window and door area m²", "Площадь проёмов м²", "Atveru platība m²")} type="number" inputMode="decimal" min={0} step={0.1} value={enteredWindowArea ?? (enteredWindowPercent === null ? "" : windowArea)} placeholder={fmt(windowArea, 2)} onChange={(e) => editOpenings(e.target.value, "area")} className="h-full w-full min-w-0 bg-transparent text-lg font-bold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" /><span className="shrink-0 text-xs text-muted-foreground">m²</span></label>
            <label className="flex min-w-0 items-center gap-1 px-2"><input aria-label={tx("Avatäidete osakaal %", "Window and door share %", "Доля проёмов %", "Atveru daļa %")} type="number" inputMode="decimal" min={0} step={0.1} value={enteredWindowArea === null && enteredWindowPercent === null ? "" : Math.round(windowPercent * 100) / 100} placeholder="12" onChange={(e) => editOpenings(e.target.value, "percent")} className="h-full w-full min-w-0 bg-transparent text-lg font-bold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" /><span className="shrink-0 text-xs text-muted-foreground">%</span></label>
          </div></div>
          <NumberField label={tx("Rõdusüvendite lisaseinad", "Balcony recess walls", "Стены балконных ниш", "Balkonu nišu sienas")} value={shape.returns} onChange={setShapeField("returns")} step={0.1} unit="m²" />
          <NumberField label={tx("Katuse pindala", "Roof area", "Площадь крыши", "Jumta platība")} value={shape.roof} onChange={setShapeField("roof")} step={0.1} unit="m²" />
          <NumberField label={tx("Põranda pindala", "Floor area", "Площадь пола", "Grīdas platība")} value={shape.floor} onChange={setShapeField("floor")} step={0.1} unit="m²" />
        </div><p className="mt-2 text-xs text-muted-foreground">{tx("Fassaad", "Facade", "Фасад", "Fasāde")}: {fmt(grossWall, 1)} − {fmt(windowArea, 1)} + {fmt(shape.returns, 1)} = {fmt(netWall, 1)} m². {tx("Osalise töö puhul sisesta ainult valitud seintel olevad aknad ja uksed.", "For partial work, enter only the windows and doors on the selected walls.", "При частичных работах введите только окна и двери на выбранных стенах.", "Daļējiem darbiem ievadiet tikai izvēlēto sienu logus un durvis.")}</p>{!openingsValid && <p role="alert" className="mt-2 font-bold">{wallLength <= 0 ? tx("Vali vähemalt üks sein või sisesta perimeeter.", "Select at least one wall or enter the perimeter.", "Выберите хотя бы одну стену или введите периметр.", "Izvēlieties vismaz vienu sienu vai ievadiet perimetru.") : tx("Avade pind ületab valitud seinte brutopinda. Paranda mõõte.", "Openings exceed the gross area of the selected walls. Check the sizes.", "Площадь проёмов превышает площадь выбранных стен. Проверьте размеры.", "Atveru platība pārsniedz izvēlēto sienu bruto platību. Pārbaudiet izmērus.")}</p>}</fieldset>
      </div>
      <aside className="min-w-0 lg:sticky lg:top-4 lg:self-start" aria-live="polite">
        <div className="border-t-4 border-primary bg-muted/40 p-5">
          <p className="text-sm font-bold uppercase text-accent">Uhouse · {tx("välispiirete keskmine", "envelope average", "среднее по оболочке", "norobežojumu vidējais")}</p>
          <div className="mt-4 grid grid-cols-2 gap-4">{renovation && <div><p className="text-xs font-bold uppercase text-muted-foreground">{tx("Enne", "Before", "До", "Pirms")}</p><p data-testid="house-before-u" className="mt-1 text-3xl font-black tabular-nums">{openingsValid ? fmt(estimate.beforeU, 3) : "—"}</p></div>}<div><p className="text-xs font-bold uppercase text-muted-foreground">{renovation ? tx("Pärast", "After", "После", "Pēc") : tx("Valitud lahendus", "Chosen solution", "Выбранное решение", "Izvēlētais risinājums")}</p><p data-testid="house-after-u" className="mt-1 text-3xl font-black tabular-nums text-accent">{openingsValid ? fmt(estimate.afterU, 3) : "—"}</p></div></div>
          <p className="mt-2 text-xs text-muted-foreground">W/m²K · Σ(U × A) / ΣA</p>
          <dl className="mt-5 grid grid-cols-2 gap-x-3 gap-y-3 border-t border-border pt-4 text-sm">
            <dt>{tx("Välispiirete pind", "Envelope area", "Площадь оболочки", "Norobežojumu platība")}</dt><dd className="text-right font-bold">{fmt(estimate.area, 1)} m²</dd>
            {renovation && <><dt>{tx("Soojakadu enne", "Heat loss before", "Теплопотери до", "Siltuma zudumi pirms")}</dt><dd className="text-right font-bold">{openingsValid ? fmt(estimate.beforeKw) : "—"} kW</dd></>}
            <dt>{tx("Soojakadu pärast", "Heat loss after", "Теплопотери после", "Siltuma zudumi pēc")}</dt><dd className="text-right font-bold">{openingsValid ? fmt(estimate.afterKw) : "—"} kW</dd>
            <dt>{tx("Temperatuuride vahe", "Temperature difference", "Разница температур", "Temperatūru starpība")}</dt><dd className="text-right font-bold">{fmt(Math.max(0, spec.indoor - spec.winter), 1)}°C</dd>
          </dl>
          {renovation && <div className="mt-5 border-t-2 border-primary pt-4"><p className="text-sm font-bold uppercase">{tx("Säästetud küttevõimsus", "Heating power saved", "Сэкономленная мощность отопления", "Ietaupītā apkures jauda")}</p><p data-testid="house-saved-kw" className="mt-2 text-4xl font-black text-accent">{openingsValid ? fmt(estimate.savedKw) : "—"} <span className="text-lg">kW</span></p><p className="mt-1 text-sm">{openingsValid ? fmt(estimate.savedPercent, 1) : "—"}% {tx("väiksem soojuskadu", "less heat loss", "меньше теплопотерь", "mazāki siltuma zudumi")}</p>{openingsValid && dT > 0 && <div className="mt-4 space-y-2 border-t border-border pt-3 text-sm">
            <p><b data-testid="house-saved-kwh-day">{tx("sääst", "saving", "экономия", "ietaupījums")} {fmt(estimate.savedKw * 24)} kWh {tx("ööpäevas", "per day", "в сутки", "diennaktī")}</b>&nbsp;{tx("ehk", "or", "то есть", "jeb")}&nbsp;{fmt(estimate.savedKw * 24 * 30, 0)} kWh {tx("kuus, kui sise ja välistemperatuuride vahe on", "per month at an indoor–outdoor difference of", "в месяц при разнице внутренней и наружной температуры", "mēnesī, ja iekšējās un ārējās temperatūras starpība ir")}&nbsp;{fmt(dT, 1)} °C.</p>
          </div>}</div>}
          <details className="group/help mt-4 border-t border-border pt-3">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold uppercase"><span>{tx("Kuidas seda lugeda", "How to read this", "Как это читать", "Kā to lasīt")}</span><span aria-hidden="true" className="text-lg leading-none group-open/help:rotate-45">+</span></summary>
            <div className="mt-3 space-y-2 text-sm">
              {renovation && openingsValid && dT > 0 && <>
                <p>{tx("Iga kraad vahet", "Each degree of difference", "Каждый градус разницы", "Katrs starpības grāds")} = <b>{fmt(estimate.savedKw / dT * 1000, 0)} W</b> {tx("ehk", "or", "или", "jeb")} {fmt(estimate.savedKw / dT * 24, 2)} kWh {tx("ööpäevas", "per day", "в сутки", "diennaktī")}.</p>
                <ul className="space-y-1 text-muted-foreground">
                  <li>{tx("Vahe", "Difference", "Разница", "Starpība")} {fmt(dT + 10, 0)} °C ({tx("10 kraadi külmem", "10 degrees colder", "на 10 градусов холоднее", "10 grādus aukstāks")}): <b className="text-foreground">{fmt(estimate.savedKw / dT * (dT + 10) * 24)} kWh {tx("ööpäevas", "per day", "в сутки", "diennaktī")}</b></li>
                  {dT > 10 && <li>{tx("Vahe", "Difference", "Разница", "Starpība")} {fmt(dT - 10, 0)} °C ({tx("10 kraadi soojem", "10 degrees warmer", "на 10 градусов теплее", "10 grādus siltāks")}): <b className="text-foreground">{fmt(estimate.savedKw / dT * (dT - 10) * 24)} kWh {tx("ööpäevas", "per day", "в сутки", "diennaktī")}</b></li>}
                </ul>
                <p className="text-xs text-muted-foreground">{tx("kW on võimsus ehk kulu hetkel; kWh on energia, mille eest arve tuleb (kW × tunnid). Sääst muutub otse temperatuurivahega: 10 kraadi rohkem vahet annab ≈", "kW is power at a given moment; kWh is the energy you are billed for (kW × hours). Savings follow the temperature difference: 10 degrees more gives ≈", "кВт — это мощность в данный момент; кВт·ч — энергия, за которую приходит счёт (кВт × часы). Экономия прямо зависит от разницы температур: на 10 градусов больше даёт ≈", "kW ir jauda konkrētajā brīdī; kWh ir enerģija, par kuru maksājat (kW × stundas). Ietaupījums mainās līdz ar temperatūras starpību: par 10 grādiem vairāk dod ≈")} {fmt(10 / dT * 100, 0)}% {tx("rohkem säästu.", "more savings.", "больше экономии.", "lielāku ietaupījumu.")}</p>
              </>}
              <p className="text-xs text-muted-foreground">{tx("Need numbrid lähevad lehe lõpus olevasse ühisesse aruandesse.", "These figures go into the shared report at the end of the page.", "Эти цифры попадают в общий отчёт в конце страницы.", "Šie skaitļi nonāk kopējā atskaitē lapas beigās.")}</p>
              <p className="text-xs leading-relaxed text-muted-foreground">{tx("Hinnanguline soojusülekanne seintest, akendest/ustest, katusest ja põrandast. See ei ole energiamärgise näitaja, küttekoormuse projekt ega aastane sääst kWh. Ventilatsioon, õhulekked, külmasillad, päike ja küttesüsteemi kasutegur ei sisaldu.", "Estimated heat transfer through walls, windows/doors, roof and floor. This is not an energy certificate figure, a heating load design or annual kWh savings. Ventilation, air leakage, thermal bridges, sun and heating system efficiency are not included.", "Ориентировочная теплопередача через стены, окна/двери, крышу и пол. Это не показатель энергосертификата, не проект тепловой нагрузки и не годовая экономия кВт·ч. Вентиляция, утечки воздуха, мостики холода, солнце и КПД системы отопления не учитываются.", "Aptuvenā siltuma pārnese caur sienām, logiem/durvīm, jumtu un grīdu. Tas nav energosertifikāta rādītājs, apkures slodzes projekts vai gada ietaupījums kWh. Ventilācija, gaisa noplūdes, aukstuma tilti, saule un apkures sistēmas lietderība nav iekļauti.")}</p>
            </div>
          </details>
        </div>
      </aside>
    </div>}
  </section>;
}