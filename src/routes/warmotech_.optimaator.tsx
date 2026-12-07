import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { NoCopy } from "@/components/NoCopy";
import { PageHero, heroButton } from "@/components/PageHero";
import { SiteLayout } from "@/components/SiteLayout";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { CuttingPlan, PieceTable } from "@/components/warmotech/CuttingPlan";
import { CuttingPlanExport } from "@/components/warmotech/CuttingPlanExport";
import { ImportPanel, REASON } from "@/components/warmotech/ImportPanel";
import { BomTable, CuttingChoices, DEFAULT_SETTINGS, RecommendedPurchase, SettingsFields, Summary, SystemToggle, T, bomText, field, fmt, num, settingsHead, toInput, type Settings } from "@/components/warmotech/shared";
import { useTr, type Tri } from "@/lib/i18n";
import { seoMeta } from "@/lib/lang-path";
import { BRAND_SHARE_META } from "@/lib/share-image";
import { ITEM, ROLE, SOURCES, UNIT } from "@/lib/warmotech/labels";
import type { ImportedOpening } from "@/lib/warmotech/import-parse";
import { MAX_OPENING_ROWS, type BarPattern, type WarmotechResult } from "@/lib/warmotech/types";
import { HANDOVER_KEY, PROJECT_KEY, useWarmotech } from "@/lib/warmotech/use-warmotech";

export const Route = createFileRoute("/warmotech_/optimaator")({
  head: ({ match }) => ({
    meta: [
      ...seoMeta(match.context.lang, {
        et: ["Warmotech optimaator — profiilid, lõikeplaan ja aruanne | Estplast", "Impordi aknanimekiri Excelist, Wordist, PDF-ist või visandi fotolt ja arvuta Warmotech PRO/PRO+ või M FRAME profiilid, kinnitused, lõikeplaan ja projekti aruanne."],
        en: ["Warmotech optimator — profiles, cutting plan and report | Estplast", "Import a window list from Excel, Word, PDF or a sketch photo and work out Warmotech PRO/PRO+ or M FRAME profiles, fixings, a cutting plan and a project report."],
        ru: ["Оптиматор Warmotech — профили, раскрой и отчёт | Estplast", "Импортируйте список окон из Excel, Word, PDF или фото эскиза и рассчитайте профили Warmotech PRO/PRO+ или M FRAME, крепёж, план раскроя и отчёт по проекту."],
      }),
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }, ...BRAND_SHARE_META,
    ],
  }),
  component: OptimatorPage,
});

type Row = ImportedOpening;
type Meta = { name: string; site: string; client: string; date: string; notes: string };
const EMPTY_META: Meta = { name: "", site: "", client: "", date: "", notes: "" };
const PLACEHOLDER: Row[] = [{ label: "A1", width: 1200, height: 1400, qty: 1 }];

/** CSV cell: quote, and neutralise spreadsheet formula prefixes. */
const cell = (v: string | number) => { let s = String(v); if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const csv = (rows: (string | number)[][]) => "\ufeff" + rows.map((r) => r.map(cell).join(";")).join("\r\n");
function download(name: string, text: string, type = "text/csv;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const slug = (s: string) => (s.trim().toLowerCase().replace(/[^a-z0-9õäöüšž]+/gi, "-").replace(/^-|-$/g, "") || "warmotech");

/** A bar's remainder written out: reusable offcut, unusable loss ("kadu"), or nothing left. */
const restKindLabel = (kind: BarPattern["restKind"], tr: (s: Tri) => string) =>
  kind === "offcut" ? tr(T("jääk", "offcut", "остаток")) : kind === "scrap" ? tr(T("kadu", "scrap", "отход")) : tr(T("pole", "none", "нет"));

function OptimatorPage() {
  const tr = useTr();
  const [meta, setMeta] = useState<Meta>(EMPTY_META);
  const [s, setS] = useState<Settings>(DEFAULT_SETTINGS);
  const [rows, setRows] = useState<Row[]>(PLACEHOLDER);
  const [placeholder, setPlaceholder] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState(false);
  const fileIn = useRef<HTMLInputElement>(null);

  // Restore the saved project (or the windows handed over from the quick widget) after hydration.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PROJECT_KEY) ?? "null");
      if (saved?.rows?.length) { setRows(saved.rows); setPlaceholder(false); }
      if (saved?.settings) setS({ ...DEFAULT_SETTINGS, ...saved.settings });
      if (saved?.meta) setMeta({ ...EMPTY_META, ...saved.meta });
      const hand = JSON.parse(localStorage.getItem(HANDOVER_KEY) ?? "null");
      localStorage.removeItem(HANDOVER_KEY);
      if (hand?.settings) setS({ ...DEFAULT_SETTINGS, ...hand.settings });
      if (hand?.rows?.length) {
        setRows((x) => (saved?.rows?.length ? [...x, ...hand.rows] : hand.rows).slice(0, MAX_OPENING_ROWS));
        setPlaceholder(false);
      }
    } catch { /* ignore broken storage */ }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(PROJECT_KEY, JSON.stringify({ meta, settings: s, rows: placeholder ? [] : rows })); } catch { /* storage full or off */ }
  }, [loaded, meta, s, rows, placeholder]);

  const q = useWarmotech(toInput(s, rows.slice(0, MAX_OPENING_ROWS)));
  const r = q.data;
  const set = (p: Partial<Settings>) => setS((x) => ({ ...x, ...p }));
  const setRow = (i: number, patch: Partial<Row>) => { setPlaceholder(false); setRows((x) => x.map((o, j) => (j === i ? { ...o, ...patch } : o))); };
  const addRows = (more: Row[]) => {
    setRows((x) => (placeholder ? more : [...x, ...more]).slice(0, MAX_OPENING_ROWS));
    setPlaceholder(false);
  };
  const units = rows.reduce((a, o) => a + (o.width > 0 && o.height > 0 ? o.qty : 0), 0);
  const flagged = rows.filter((o) => o.needsCheck).length;
  const fileBase = slug(meta.name);

  const exportOpenings = () => download(`${fileBase}-aknad.csv`, csv([["label", "width_mm", "height_mm", "qty"], ...rows.map((o) => [o.label, o.width, o.height, o.qty])]));
  const exportCutting = (res: WarmotechResult) => download(`${fileBase}-loikeplaan.csv`, csv([
    [tr(T("Muster", "Pattern", "Схема")), tr(T("Profiili pikkus, mm", "Bar length, mm", "Длина профиля, мм")), tr(T("Profiile", "Bars", "Профилей")), tr(T("Lõiked (tähis detail mm)", "Cuts (label piece mm)", "Резы (обозн. деталь мм)")), tr(T("Jääk, mm", "Rest, mm", "Остаток, мм")), tr(T("Jäägi liik", "Rest type", "Тип остатка"))],
    ...res.patterns.map((p, i) => [i + 1, p.stock, p.count, p.cuts.map((c) => `${c.label} ${tr(ROLE[c.role])} ${c.length}${c.joined ? " (jätk)" : ""}`).join(" | "), p.rest, restKindLabel(p.restKind, tr)]),
    [], [tr(T("Aken", "Window", "Окно")), tr(T("Detail", "Piece", "Деталь")), tr(T("Pikkus, mm", "Length, mm", "Длина, мм")), tr(T("Tk", "Qty", "Шт"))],
    ...res.pieces.map((p) => [p.label, tr(ROLE[p.role]), p.length, p.qty]),
  ]));
  const exportBom = (res: WarmotechResult) => download(`${fileBase}-materjalid.csv`, csv([
    [tr(T("Toode", "Item", "Позиция")), "Spec", tr(T("Kogus", "Quantity", "Количество")), tr(T("Ühik", "Unit", "Ед."))],
    ...res.bom.map((l) => [tr(ITEM[l.id]), l.spec ?? "", l.qty ?? "—", tr(UNIT[l.unit])]),
  ]));
  const saveProject = () => download(`${fileBase}.warmotech.json`, JSON.stringify({ app: "estplast-warmotech-optimaator", version: 1, meta, settings: s, rows }, null, 2), "application/json");
  const loadProject = async (f: File) => {
    try {
      const p = JSON.parse(await f.text());
      if (Array.isArray(p.rows)) { setRows(p.rows.slice(0, MAX_OPENING_ROWS)); setPlaceholder(false); }
      if (p.settings) setS({ ...DEFAULT_SETTINGS, ...p.settings });
      if (p.meta) setMeta({ ...EMPTY_META, ...p.meta });
    } catch { /* not a project file */ }
  };
  const copy = async () => {
    if (!r) return;
    const ops = rows.filter((o) => o.width > 0 && o.height > 0 && o.qty > 0).map((o) => `${o.label}: ${o.width} × ${o.height} mm × ${o.qty}`);
    const head = [meta.name, meta.site].filter(Boolean).join(" — ");
    try { await navigator.clipboard.writeText(bomText(r, [head, settingsHead(s, tr)].filter(Boolean).join("\n"), ops, tr)); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setCopied(false); }
  };

  const card = "rounded-sm border-2 border-border bg-card p-4 md:p-6";
  const h2 = "font-display text-2xl uppercase md:text-3xl";
  const btn = "rounded-sm border-2 border-foreground px-4 py-2 font-bold uppercase disabled:opacity-40";
  const metaField = (k: keyof Meta, label: Tri, type = "text") => (
    <label className="flex flex-col gap-1 text-sm font-semibold">{tr(label)}
      <input type={type} value={meta[k]} maxLength={120} onChange={(e) => setMeta((m) => ({ ...m, [k]: e.target.value }))} className={field} /></label>
  );

  return (
    <SiteLayout>
      <div className="wt-noprint">
        <PageHero variant="plain" size="compact" eyebrow={tr(T("Tööriistad · Warmotech", "Tools · Warmotech", "Инструменты · Warmotech"))}
          title={tr(T("Projekti optimaator", "Project optimator", "Проектный оптиматор"))}
          lede={tr(T("Impordi aknanimekiri, vali süsteem ja saa profiilide kogus, kinnitused, lõikeplaan ning prinditav aruanne.", "Import your window list, pick a system and get profile quantities, fixings, a cutting plan and a printable report.", "Импортируйте список окон, выберите систему и получите количество профилей, крепёж, план раскроя и отчёт для печати."))}
          actions={<>
            <Link to="/warmotech" hash="optimaator" className={heroButton("plain", "secondary")}>{tr(T("← Kiirarvutus", "← Quick estimate", "← Быстрый расчёт"))}</Link>
            <Link to="/kasulikku/$slug" params={{ slug: "warmotech-optimaatori-juhend" }} className={heroButton("plain", "secondary")}>{tr(T("Kasutusjuhend", "How to use it", "Как пользоваться"))}</Link>
          </>} />
      </div>

      <NoCopy className="wt-report mx-auto max-w-6xl space-y-8 px-4 py-10">
        <section className={card}>
          <h2 className={h2}>{tr(T("1. Projekt", "1. Project", "1. Проект"))}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {metaField("name", T("Projekti nimi", "Project name", "Название проекта"))}
            {metaField("site", T("Objekt / aadress", "Site / address", "Объект / адрес"))}
            {metaField("client", T("Klient / viide", "Client / reference", "Клиент / ссылка"))}
            {metaField("date", T("Kuupäev", "Date", "Дата"), "date")}
          </div>
          <label className="mt-3 flex flex-col gap-1 text-sm font-semibold">{tr(T("Märkused", "Notes", "Примечания"))}
            <textarea value={meta.notes} maxLength={2000} rows={2} onChange={(e) => setMeta((m) => ({ ...m, notes: e.target.value }))} className={field} /></label>
          <div className="wt-noprint mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={saveProject} className={btn}>{tr(T("Salvesta projekt", "Save project", "Сохранить проект"))}</button>
            <button type="button" onClick={() => fileIn.current?.click()} className={btn}>{tr(T("Ava projekt", "Open project", "Открыть проект"))}</button>
            <input ref={fileIn} type="file" accept=".json" className="sr-only" aria-label={tr(T("Ava projekti fail", "Open project file", "Открыть файл проекта"))} onChange={(e) => { const f = e.target.files?.[0]; if (f) void loadProject(f); e.target.value = ""; }} />
            <span className="self-center text-xs text-muted-foreground">{tr(T("Projekt püsib ka selles brauseris.", "The project is also kept in this browser.", "Проект также сохраняется в этом браузере."))}</span>
          </div>
        </section>

        <section className={card}>
          <h2 className={h2}>{tr(T("2. Süsteem", "2. System", "2. Система"))}</h2>
          <div className="mt-4"><SystemToggle value={s.system} onChange={(system) => set({ system })} tr={tr} /></div>
          <div className="mt-4"><SettingsFields s={s} set={set} tr={tr} showKerf /></div>
        </section>

        <section className={card}>
          <h2 className={h2}>{tr(T("3. Aknad ja uksed", "3. Windows and doors", "3. Окна и двери"))}</h2>
          <div className="wt-noprint mt-4"><ImportPanel onAdd={addRows} /></div>

          <div className="mt-6 flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm"><b>{rows.length}</b> {tr(T("rida", "rows", "строк"))} · <b>{units}</b> {tr(T("ava", "openings", "проёмов"))}
              {flagged > 0 && <> · <span className="font-semibold">{flagged} {tr(T("vajab kontrolli", "need checking", "нужно проверить"))}</span></>}</p>
            <div className="wt-noprint flex flex-wrap gap-3">
              <button type="button" onClick={() => { setPlaceholder(false); setRows((x) => [...x, { label: `A${x.length + 1}`, width: 1000, height: 1200, qty: 1 }]); }} className={btn}>+ {tr(T("Lisa rida", "Add row", "Добавить строку"))}</button>
              <AlertDialog>
                <AlertDialogTrigger asChild><button type="button" className="rounded-sm border-2 border-border px-4 py-2 font-bold uppercase">{tr(T("Tühjenda nimekiri", "Clear list", "Очистить список"))}</button></AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader><AlertDialogTitle>{tr(T(`Kustutada kõik ${rows.length} rida?`, `Delete all ${rows.length} rows?`, `Удалить все строки (${rows.length})?`))}</AlertDialogTitle></AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>{tr(T("Loobu", "Cancel", "Отмена"))}</AlertDialogCancel>
                    <AlertDialogAction onClick={() => { setRows(PLACEHOLDER); setPlaceholder(true); }}>{tr(T("Kustuta", "Delete", "Удалить"))}</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
          <div className="mt-3 max-h-[36rem] overflow-auto print:max-h-none print:overflow-visible">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="sticky top-0 bg-card"><tr className="border-b-2 border-border text-left text-xs uppercase tracking-widest text-muted-foreground">
                <th className="py-2 pr-2">{tr(T("Tähis", "Label", "Обозн."))}</th><th className="px-2">{tr(T("Laius, mm", "Width, mm", "Ширина, мм"))}</th><th className="px-2">{tr(T("Kõrgus, mm", "Height, mm", "Высота, мм"))}</th><th className="px-2">{tr(T("Tk", "Qty", "Шт"))}</th><th className="px-2">{tr(T("Märkus", "Note", "Примечание"))}</th><th className="wt-noprint" />
              </tr></thead>
              <tbody>
                {rows.map((o, i) => (
                  <tr key={i} className={`border-b border-border align-top ${o.needsCheck ? "bg-sky/30" : ""}`}>
                    <td className="py-1 pr-2"><input value={o.label} onChange={(e) => setRow(i, { label: e.target.value.slice(0, 40) })} className={`${field} w-24`} aria-label={tr(T("Tähis", "Label", "Обозначение"))} /></td>
                    <td className="px-2"><input type="number" min={0} value={o.width || ""} onChange={(e) => setRow(i, { width: num(e.target.value) })} className={`${field} w-24`} aria-label={`${o.label} ${tr(T("laius", "width", "ширина"))}`} /></td>
                    <td className="px-2"><input type="number" min={0} value={o.height || ""} onChange={(e) => setRow(i, { height: num(e.target.value) })} className={`${field} w-24`} aria-label={`${o.label} ${tr(T("kõrgus", "height", "высота"))}`} /></td>
                    <td className="px-2"><input type="number" min={0} value={o.qty || ""} onChange={(e) => setRow(i, { qty: num(e.target.value) })} className={`${field} w-20`} aria-label={`${o.label} ${tr(T("kogus", "quantity", "количество"))}`} /></td>
                    <td className="px-2 py-1 text-xs">
                      {o.source && <div className="break-all text-muted-foreground">{o.source}</div>}
                      {o.needsCheck && (
                        <div className="flex flex-wrap items-center gap-2 font-semibold">
                          {o.reason ? (REASON[o.reason] ? tr(REASON[o.reason]) : o.reason) : tr(REASON.odd_size)}
                          <button type="button" onClick={() => setRow(i, { needsCheck: false })} className="wt-noprint underline">{tr(T("Kontrollitud ✓", "Checked ✓", "Проверено ✓"))}</button>
                        </div>
                      )}
                    </td>
                    <td className="wt-noprint pl-1 text-right"><button type="button" onClick={() => { setPlaceholder(false); setRows((x) => (x.length === 1 ? PLACEHOLDER : x.filter((_, j) => j !== i))); }} aria-label={tr(T("Eemalda rida", "Remove row", "Удалить строку"))} className="rounded-sm px-2 py-1 text-lg text-muted-foreground hover:text-foreground">×</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className={card} aria-live="polite" aria-busy={q.isFetching}>
          <h2 className={h2}>{tr(T("4. Tulemus", "4. Result", "4. Результат"))}</h2>
          {r ? (
            <div className="mt-4 grid gap-8 lg:grid-cols-2">
              <div className="min-w-0">
                <Summary r={r} tr={tr} />
                <RecommendedPurchase r={r} s={s} set={set} tr={tr} />
                <CuttingChoices r={r} s={s} set={set} tr={tr} />
                <p className="mt-2 text-sm text-muted-foreground">{settingsHead(s, tr)} · U = {fmt(r.uValue, 2)} W/(m²·K){s.kerf ? ` · ${tr(T("saetee", "kerf", "пропил"))} ${s.kerf} mm` : ""}</p>
                <BomTable bom={r.bom} tr={tr} />
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-xl uppercase">{tr(T("Detailid akende kaupa", "Pieces per window", "Детали по окнам"))}</h3>
                <div className="mt-2 max-h-[28rem] overflow-auto print:max-h-none"><PieceTable pieces={r.pieces} tr={tr} /></div>
              </div>
            </div>
          ) : q.isError ? <p className="mt-4">{tr(T("Arvutus ei õnnestunud. Kontrolli mõõte ja proovi uuesti.", "The calculation failed. Check the sizes and try again.", "Расчёт не удался. Проверьте размеры и попробуйте снова."))}</p>
            : <p className="mt-4 text-muted-foreground">{tr(T("Arvutan…", "Calculating…", "Считаю…"))}</p>}
        </section>

        {r && (
          <section className={card}>
            <h2 className={h2}>{tr(T("5. Lõikeplaan", "5. Cutting plan", "5. План раскроя"))}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{tr(T(`Iga riba = üks profiil, joonistatud oma pikkuses. Jäägid ≥ ${r.minJointPartMm} mm kasutatakse ära järgmistes lõigetes ja jätkudes; lühemad sobivad tugiklotsideks.`, `Each strip = one profile, drawn to its length. Offcuts ≥ ${r.minJointPartMm} mm are reused in later cuts and joints; shorter ones can still give supports.`, `Каждая полоса = один профиль в своей длине. Остатки ≥ ${r.minJointPartMm} мм идут в следующие резы и стыки; более короткие — на опоры.`))}</p>
            <div className="mt-4"><CuttingPlan patterns={r.patterns} stock={r.stockMm} tr={tr} /></div>
          </section>
        )}

        <section className={`${card} wt-noprint`}>
          <h2 className={h2}>{tr(T("6. Väljund", "6. Output", "6. Вывод"))}</h2>
          {r && <div className="mt-4"><CuttingPlanExport result={r} settings={settingsHead(s, tr)} kerf={s.kerf} project={meta} fileBase={fileBase} tr={tr} disabled={!q.isCurrent} /></div>}
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={() => window.print()} disabled={!r} className={btn}>{tr(T("Prindi / salvesta PDF", "Print / save PDF", "Печать / PDF"))}</button>
            <button type="button" onClick={() => r && exportCutting(r)} disabled={!r} className={btn}>{tr(T("Lõikeplaan CSV", "Cutting list CSV", "Раскрой CSV"))}</button>
            <button type="button" onClick={() => r && exportBom(r)} disabled={!r} className={btn}>{tr(T("Materjalid CSV", "Materials CSV", "Материалы CSV"))}</button>
            <button type="button" onClick={exportOpenings} className={btn}>{tr(T("Aknad CSV", "Windows CSV", "Окна CSV"))}</button>
            <button type="button" onClick={copy} disabled={!r} className={btn}>{copied ? tr(T("Kopeeritud ✓", "Copied ✓", "Скопировано ✓")) : tr(T("Kopeeri nimekiri", "Copy list", "Копировать список"))}</button>
            <Link to="/kontakt" className="rounded-sm bg-accent px-4 py-2 font-bold uppercase text-accent-foreground">{tr(T("Küsi pakkumist", "Ask for a quote", "Запросить предложение"))}</Link>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">{tr(T("Pakkumise jaoks lisa kirjale aknad CSV või salvestatud projekt.", "For a quote, attach the windows CSV or the saved project to your message.", "Для предложения приложите к письму CSV окон или сохранённый проект."))}</p>
        </section>

        <p className="text-sm text-muted-foreground">
          {tr(T("Esialgne hinnang; lõpliku koguse ja hinna kinnitab müüja. Reeglid: ", "Preliminary estimate; sales confirms the final quantity and price. Rules: ", "Предварительная оценка; окончательное количество и цену подтвердит продавец. Правила: "))}
          <a href={SOURCES[s.system].url} target="_blank" rel="noopener noreferrer" className="underline">{SOURCES[s.system].title} ↗</a>.
          {" "}{tr(T("Akna kinnitamine raami külge käib aknatootja juhise järgi ja pole siin arvestatud.", "Fixing the window to the frame follows the window maker's instructions and is not counted here.", "Крепление окна к раме — по инструкции производителя окна, здесь не учтено."))}
        </p>
      </NoCopy>
    </SiteLayout>
  );
}
