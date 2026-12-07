import { useEffect, useRef, useState } from "react";
import { Button, NumberField } from "./controls";
import { openingPreviews } from "./scan-previews";
import { makeTx, type CalcLang } from "./SimpleEstimate";
import { windowTotals, type AnalysePhoto, type BuildingImagery, type WindowEstimate } from "./windows";

const ACCEPT = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

export function WindowPhotos({ imagery, analyse, streetViewKey, onApply, lang }: { lang?: CalcLang; imagery?: BuildingImagery; analyse?: AnalysePhoto; streetViewKey?: string; onApply: (area: number, windows: WindowEstimate[], source: string) => void }) {
  type Shot = { id: string; name: string; data: string; windows: WindowEstimate[]; warnings: string[]; scannedFor: string | null };
  const tx = makeTx(lang);
  const [shots, setShots] = useState<Shot[]>([]);
  const [note, setNote] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [batchBusy, setBatchBusy] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [showStreet, setShowStreet] = useState(false);
  const [authorizedOrigin, setAuthorizedOrigin] = useState(false);
  useEffect(() => { setAuthorizedOrigin(/\.(lovable\.app|lovableproject\.com)$/.test(window.location.hostname)); }, []);
  useEffect(() => { setShots([]); setShowStreet(false); setBusy(null); }, [imagery?.maaUrl]);
  // Remember each file + comment; changing editable results never triggers another paid read.
  const scanKey = note.trim();
  const windows = shots.flatMap((s) => s.windows.map((w) => ({ ...w, id: `${s.id}:${w.id}`, kind: w.kind, source: s.name })));
  const totals = windowTotals(windows);
  const [editing, setEditing] = useState<string | null>(null);
  const groups = Array.from(windows.reduce((m, w) => { const key = `${Math.round(w.width * 20)}x${Math.round(w.height * 20)}`; m.set(key, [...(m.get(key) ?? []), w]); return m; }, new Map<string, WindowEstimate[]>()), ([key, items]) => ({ key, items }));
  const patch = (key: string, update: Partial<WindowEstimate>) => { const [sid, wid] = key.split(":"); setShots((items) => items.map((s) => s.id !== sid ? s : { ...s, windows: s.windows.map((w) => w.id === wid ? { ...w, ...update } : w) })); };
  const addFiles = async (files: FileList | null) => {
    setError("");
    const batch = Array.from(files ?? []);
    if (batch.length > 8) { setError(tx("Vali korraga kuni 8 faili.", "Choose up to 8 files at a time.", "Выберите не более 8 файлов за раз.", "Izvēlieties līdz 8 failiem vienlaikus.")); return; }
    for (const file of batch) {
      if (!ACCEPT.includes(file.type) || file.size > 5_000_000) { setError(tx("Vali JPG, PNG, WebP foto või PDF kuni 5 MB.", "Choose a JPG, PNG, WebP photo or PDF up to 5 MB.", "Выберите фото JPG, PNG, WebP или PDF до 5 МБ.", "Izvēlieties JPG, PNG, WebP foto vai PDF līdz 5 MB.")); continue; }
      const data = await new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = reject; reader.readAsDataURL(file); }).catch(() => "");
      if (data) setShots((items) => [...items, { id: `p${Date.now()}${Math.random().toString(36).slice(2, 6)}`, name: file.name, data, windows: [], warnings: [], scannedFor: null }]);
    }
  };
  const scan = async (shot: Shot) => {
    if (!analyse) return;
    setBusy(shot.id); setError("");
    try {
      const r = await analyse({ image: shot.data, fileName: shot.name, note });
      const results = await openingPreviews(shot.data, r.windows).catch(() => r.windows);
      if (r.error) setError(`${shot.name}: ${r.error}`);
      setShots((items) => items.map((s) => s.id === shot.id ? { ...s, windows: results, warnings: r.warnings, scannedFor: r.error ? null : scanKey } : s));
    } catch { setError(tx("Fotoanalüüs pole hetkel saadaval. Sisesta avad käsitsi.", "Photo analysis is not available right now. Enter openings by hand.", "Анализ фото сейчас недоступен. Введите проёмы вручную.", "Foto analīze pašlaik nav pieejama. Ievadiet atveres manuāli.")); }
    finally { setBusy(null); }
  };
  const scanPending = async () => {
    if (batchBusy || busy !== null || !analyse) return;
    setBatchBusy(true);
    try { for (const shot of shots.filter((s) => s.scannedFor !== scanKey)) await scan(shot); }
    finally { setBatchBusy(false); }
  };
  const locked = batchBusy || busy !== null;
  return <details className="group/scanner mt-5 border-t-2 border-border pt-3">
    <summary className="cursor-pointer list-none py-1">
      <span className="flex items-center justify-between gap-3"><span className="text-base font-black uppercase">{tx("Aknad jooniselt või fotolt", "Windows from a drawing or photo", "Окна с чертежа или фото", "Logi no rasējuma vai foto")} <span className="text-xs font-bold normal-case text-muted-foreground">({tx("valikuline", "optional", "необязательно", "neobligāti")})</span></span><span className="flex h-9 shrink-0 items-center gap-2 rounded-sm border border-primary bg-primary px-3 text-xs font-black uppercase text-primary-foreground"><span className="group-open/scanner:hidden">{tx("Ava", "Open", "Открыть", "Atvērt")}</span><span className="hidden group-open/scanner:inline">{tx("Sulge", "Close", "Закрыть", "Aizvērt")}</span><span aria-hidden="true" className="text-lg leading-none group-open/scanner:rotate-45">+</span></span></span>
    </summary>
    {imagery && <div className="mt-3 flex flex-wrap gap-3">
      {imagery && <a className="font-bold text-accent underline" target="_blank" rel="noreferrer" href={imagery.maaUrl}>{tx("Maa- ja Ruumiameti kaldvaated ↗", "Land and Spatial Board oblique views ↗", "Наклонные снимки Земельного департамента ↗", "Igaunijas Zemes dienesta slīpskati ↗")}</a>}
      {imagery && <Button onClick={() => setShowStreet((v) => !v)} aria-pressed={showStreet}>Google Street View</Button>}
    </div>}
    {showStreet && imagery && <div className="mt-3">
      {authorizedOrigin && streetViewKey ? <iframe title="Google Street View — hoone visuaalne võrdlus" className="h-80 w-full border-0" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen src={`https://www.google.com/maps/embed/v1/streetview?key=${streetViewKey}&location=${imagery.latitude},${imagery.longitude}&fov=90`} /> : <p className="text-sm text-muted-foreground">{tx("Street View avaneb avaldatud lovable.app aadressil.", "Street View opens on the published site.", "Street View открывается на опубликованном сайте.", "Street View atveras publicētajā vietnē.")}</p>}
      <p className="mt-2 text-sm text-muted-foreground"><b className="text-foreground">{tx("Miks Street View?", "Why Street View?", "Зачем Street View?", "Kāpēc Street View?")}</b> {tx("Kiire pilk hoone välimusele — ehitusjuht või arhitekt näeb fassaadi seisukorda, akende jaotust ja räästaid ilma kaardirakendust avamata. Pilti ei saadeta AI-le ega kasutata mõõtmiseks.", "A quick look at the building — see the facade condition, window layout and eaves without opening a map app. The image is not sent to AI or used for measuring.", "Быстрый взгляд на здание — состояние фасада, расположение окон и свесы без открытия карт. Изображение не отправляется ИИ и не используется для измерений.", "Ātrs skats uz ēku — fasādes stāvoklis, logu izvietojums un dzegas bez karšu lietotnes. Attēls netiek sūtīts MI un netiek izmantots mērīšanai.")}</p>
    </div>}
    <div className={`relative mt-3 rounded-lg border-2 bg-background focus-within:border-primary ${dragOver ? "border-dashed border-primary" : "border-primary/50"}`}
      onDragOver={(e) => { e.preventDefault(); if (!locked) setDragOver(true); }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragOver(false); }}
      onDrop={(e) => { e.preventDefault(); setDragOver(false); if (!locked) void addFiles(e.dataTransfer.files); }}>
      {shots.length > 0 && <ul className="flex flex-wrap gap-2 px-3 pt-3">{shots.map((shot) => <li key={shot.id} className="flex max-w-full items-center gap-2 rounded-sm border border-border bg-muted px-2 py-1 text-xs">
        {shot.data.startsWith("data:application/pdf") ? <span className="shrink-0 font-bold">PDF</span> : <img src={shot.data} alt="" className="h-7 w-7 shrink-0 object-contain" />}
        <span className="min-w-0 truncate" title={shot.name}>{shot.name}</span>
        {shot.scannedFor === scanKey && <span className="shrink-0 text-primary">✓ {shot.windows.length} {tx("ava", "openings", "проёмов", "atveres")}</span>}
        <Button aria-label={`${tx("Eemalda", "Remove", "Удалить", "Noņemt")} ${shot.name}`} title={tx("Eemalda fail", "Remove file", "Удалить файл", "Noņemt failu")} disabled={locked} className="!min-h-6 shrink-0 !border-0 !p-0.5" onClick={() => setShots((items) => items.filter((s) => s.id !== shot.id))}>×</Button>
      </li>)}</ul>}
      <textarea aria-label={tx("Kommentaar või mõõtude vihje", "Comment or size hint", "Комментарий или подсказка размеров", "Komentārs vai izmēru norāde")} value={note} onChange={(e) => { setNote(e.target.value); e.target.style.height = "auto"; e.target.style.height = `${Math.min(e.target.scrollHeight, 180)}px`; }} maxLength={600} disabled={locked} rows={2}
        onPaste={(e) => { if (e.clipboardData.files.length && !locked) { e.preventDefault(); void addFiles(e.clipboardData.files); } }}
        placeholder={tx("Kirjelda avasid või lisa mõõtude vihje — või lohista siia joonis, foto või PDF", "Describe the openings or add a size hint — or drop a drawing, photo or PDF here", "Опишите проёмы или добавьте подсказку размеров — или перетащите сюда чертёж, фото или PDF", "Aprakstiet atveres vai pievienojiet izmēru norādi — vai ievelciet šeit rasējumu, foto vai PDF")}
        className="block min-h-16 max-h-48 w-full resize-none rounded-lg bg-transparent px-4 pb-1 pt-3 text-sm text-foreground outline-none placeholder:text-muted-foreground" />
      <div className="flex items-center gap-2 px-2 pb-2">
        <input ref={fileRef} aria-label="Fassaadifoto" type="file" multiple accept={ACCEPT.join(",")} className="sr-only" disabled={locked} onChange={async (e) => { await addFiles(e.target.files); e.target.value = ""; }} />
        <input ref={cameraRef} aria-label="Tee foto" type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="sr-only" disabled={locked} onChange={async (e) => { await addFiles(e.target.files); e.target.value = ""; }} />
        <div className="relative shrink-0" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setMenuOpen(false); }}>
          <Button aria-label={tx("Lisa fail, foto või muu", "Add file, photo or more", "Добавить файл, фото и др.", "Pievienot failu, foto u.c.")} title={tx("Lisa fail, foto või muu", "Add file, photo or more", "Добавить файл, фото и др.", "Pievienot failu, foto u.c.")} aria-expanded={menuOpen} aria-haspopup="menu" disabled={locked} className="!h-9 !min-h-9 !w-9 !rounded-full !border !p-0 text-xl" onClick={() => setMenuOpen((v) => !v)}>+</Button>
          {menuOpen && <div role="menu" className="absolute left-0 top-full z-20 mt-1 w-64 max-w-[calc(100vw-4rem)] rounded-sm border border-border bg-background p-1 shadow-sm">
            <Button role="menuitem" className="w-full !min-h-9 justify-start !border-0 text-sm" onClick={() => { fileRef.current?.click(); setMenuOpen(false); }}><span aria-hidden="true">＋</span> {tx("Lisa fail või foto", "Add file or photo", "Добавить файл или фото", "Pievienot failu vai foto")}</Button>
            <Button role="menuitem" className="w-full !min-h-9 justify-start !border-0 text-sm" onClick={() => { cameraRef.current?.click(); setMenuOpen(false); }}><svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 7h4l2-3h6l2 3h4v13H3z" /><circle cx="12" cy="13" r="4" /></svg> {tx("Tee foto", "Take photo", "Сделать фото", "Uzņemt foto")}</Button>
            <div className="my-1 border-t border-border" />
            <Button role="menuitem" className="w-full !min-h-9 justify-start !border-0 text-sm" onClick={() => { setShowHelp((v) => !v); setMenuOpen(false); }}><span aria-hidden="true">ⓘ</span> {tx("Miks aknad, kui ostan EPS-i?", "Why windows if I buy EPS?", "Зачем окна, если покупаю EPS?", "Kāpēc logi, ja pērku EPS?")}</Button>
          </div>}
        </div>
        <span className="min-w-0 flex-1 text-xs text-muted-foreground">{locked ? tx("Analüüsin…", "Analysing…", "Анализирую…", "Analizēju…") : tx("JPG, PNG, WebP, PDF · kuni 8 faili · 5 MB/fail", "JPG, PNG, WebP, PDF · up to 8 files · 5 MB/file", "JPG, PNG, WebP, PDF · до 8 файлов · 5 МБ/файл", "JPG, PNG, WebP, PDF · līdz 8 failiem · 5 MB/fails")}</span>
        <Button aria-label={tx("Tuvasta aknad ja uksed", "Detect windows and doors", "Распознать окна и двери", "Atpazīt logus un durvis")} title={tx("Tuvasta aknad ja uksed", "Detect windows and doors", "Распознать окна и двери", "Atpazīt logus un durvis")} disabled={!analyse || locked || !shots.some((s) => s.scannedFor !== scanKey)} onClick={() => void scanPending()} className="!h-9 !min-h-9 !w-9 shrink-0 !rounded-full !border-primary bg-primary !p-0 text-primary-foreground hover:!bg-primary/90"><svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 19V5m-6 6 6-6 6 6" /></svg></Button>
      </div>
    </div>
    {showHelp && <p className="mt-2 text-sm text-muted-foreground">{tx("Miks aknad, kui ostan EPS-i? Aknad ja uksed on 10–25% fassaadist — need lahutatakse, et EPS-i ei tellitaks üle.", "Why windows if I buy EPS? Windows and doors are 10–25% of the facade — they are deducted so you do not over-order EPS.", "Зачем окна, если покупаю EPS? Окна и двери — 10–25% фасада; их вычитают, чтобы не заказать лишний EPS.", "Kāpēc logi, ja pērku EPS? Logi un durvis ir 10–25% fasādes — tos atskaita, lai nepasūtītu par daudz EPS.")}<br />{tx("Failist saadud loendist arvestatakse soovi korral ka Warmotechi aknaprofiilide kogus ning täpsem soojapidavuse arvestus.", "The list from the file can also give the Warmotech window profile quantity and a more exact thermal estimate.", "Из списка можно также рассчитать количество профилей Warmotech и точнее оценить теплозащиту.", "No saraksta var aprēķināt arī Warmotech logu profilu daudzumu un precīzāku siltumnoturību.")}<br />{tx("Ei ole kohustuslik - süsteem arvestab vaikimisi 12%, saad akende pinna määrata allpool m2 järgi või jätta hoopis tühjaks.", "Not required — 12% is used by default; you can set the window area below in m² or leave it blank.", "Необязательно — по умолчанию 12%; площадь окон можно задать ниже в м² или оставить пустой.", "Nav obligāti — pēc noklusējuma 12%; logu platību var norādīt zemāk m² vai atstāt tukšu.")}</p>}
    {shots.some((s) => s.warnings.length > 0) && <ul className="mt-2 list-disc space-y-1 pl-5 text-xs">{shots.flatMap((s) => s.warnings.map((w, i) => <li key={`${s.id}-${i}`}>{s.name}: {w}</li>))}</ul>}
    {error && <p className="mt-3 font-bold" role="alert">{error}</p>}
    {windows.length > 0 && <div className="mt-4">
      <p className="font-bold">{tx("Nähtavad avad", "Visible openings", "Видимые проёмы", "Redzamās atveres")}: {windows.length}. {tx("Märgi kaasatavad avad.", "Tick the openings to include.", "Отметьте учитываемые проёмы.", "Atzīmējiet iekļaujamās atveres.")}</p>
      <ul className="mt-3 grid gap-x-6 gap-y-1 md:grid-cols-2">{groups.map((g) => { const w = g.items[0]; const on = g.items.every((x) => x.included); const set = (u: Partial<WindowEstimate>) => g.items.forEach((x) => patch(x.id, u));
        return <li key={g.key} className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border py-2">
          <label className="flex shrink-0 items-center gap-2 font-bold"><input className="h-5 w-5" type="checkbox" checked={on} onChange={(e) => set({ included: e.target.checked })} />{tx("ava", "opening", "проём", "atvere")} {w.id.split(":")[1]}</label>
          {w.preview && <img src={w.preview} alt={`${w.kind} · väljalõige`} title={w.kind} className="h-10 w-10 shrink-0 border border-border object-contain" />}
          {g.items.length > 1 && <span className="font-black">{g.items.length} tk</span>}
          <span className="text-sm">{tx("laius", "width", "ширина", "platums")} <b>{w.width.toFixed(2)}</b> · {tx("kõrgus", "height", "высота", "augstums")} <b>{w.height.toFixed(2)}</b> m</span>
          <span className="text-sm text-muted-foreground">≈ {(w.width * w.height * g.items.length).toFixed(1)} m²</span>
          <button type="button" className="ml-auto text-xs font-bold text-accent underline" onClick={() => setEditing(editing === g.key ? null : g.key)}>{editing === g.key ? tx("Valmis", "Done", "Готово", "Gatavs") : tx("Muuda", "Edit", "Изменить", "Mainīt")}</button>
          {editing === g.key && <div className="grid w-full grid-cols-2 gap-2"><NumberField label={`${tx("Ava", "Opening", "Проём", "Atvere")} ${w.id.split(":")[1]} ${tx("laius", "width", "ширина", "platums")}`} value={w.width} onChange={(v) => set({ width: v })} step={0.01} unit="m" /><NumberField label={`${tx("Ava", "Opening", "Проём", "Atvere")} ${w.id.split(":")[1]} ${tx("kõrgus", "height", "высота", "augstums")}`} value={w.height} onChange={(v) => set({ height: v })} step={0.01} unit="m" /></div>}
        </li>; })}</ul>
      <p className="mt-2 text-xs text-muted-foreground">{tx("Sama mõõduga avad (±5 cm) on koondatud. EPS-i jaoks piisab ligikaudsest pinnast; täpseid mõõte on vaja vaid Warmotechi profiilide jaoks.", "Openings of the same size (±5 cm) are grouped. An approximate area is enough for EPS; exact sizes are needed only for Warmotech profiles.", "Проёмы одного размера (±5 см) сгруппированы. Для EPS достаточно приблизительной площади; точные размеры нужны только для профилей Warmotech.", "Vienāda izmēra atveres (±5 cm) ir apvienotas. EPS pietiek ar aptuvenu platību; precīzi izmēri vajadzīgi tikai Warmotech profiliem.")}</p>
      <p className="mt-3 font-bold">{tx("Valitud", "Selected", "Выбрано", "Izvēlētas")} {totals.count} {tx("ava", "openings", "проёмов", "atveres")} · {totals.area.toFixed(2)} m² · {tx("ümbermõõt", "perimeter", "периметр", "perimetrs")} {totals.perimeter.toFixed(2)} jm</p>
      <Button className="mt-3 bg-primary text-primary-foreground" disabled={!totals.count || windows.some((w) => w.included && (!w.width || !w.height))} onClick={() => onApply(totals.area, windows.filter((w) => w.included), `Kasutaja joonised/fotod: ${shots.map((x) => x.name).join(", ")}${note.trim() ? ` · Kommentaar: ${note.trim()}` : ""}`)}>{tx("Kinnita valitud avade pind", "Confirm selected opening area", "Подтвердить площадь выбранных проёмов", "Apstiprināt izvēlēto atveru platību")}</Button>
      <p className="mt-2 text-sm text-muted-foreground">{tx("Kinnitamine asendab avade kogupinna kõigi fotode valikuga. Sama ava ei tohi mitmelt fotolt topelt lugeda — eemalda linnuke kordusel.", "Confirming replaces the total opening area with the selection from all photos. Do not count the same opening twice from several photos — untick repeats.", "Подтверждение заменит общую площадь проёмов выбором со всех фото. Не считайте один проём дважды — снимите галочку с повторов.", "Apstiprināšana aizstāj kopējo atveru platību ar visu foto izvēli. Neskaitiet vienu atveri divreiz — noņemiet atzīmi atkārtojumiem.")}</p>
    </div>}
  </details>;
}