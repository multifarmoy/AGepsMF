import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { NoCopy } from "@/components/NoCopy";
import { BomTable, CuttingChoices, DEFAULT_SETTINGS, RecommendedPurchase, SettingsFields, Summary, SystemToggle, T, bomText, field, num, settingsHead, toInput, type Settings } from "@/components/warmotech/shared";
import { useTr } from "@/lib/i18n";
import { SOURCES } from "@/lib/warmotech/labels";
import type { Opening } from "@/lib/warmotech/types";
import { HANDOVER_KEY, useWarmotech } from "@/lib/warmotech/use-warmotech";

/** Quick estimate on /warmotech; the full project optimator (import, cutting list, report) is /warmotech/optimaator. */
export function WarmotechOptimizer() {
  const tr = useTr();
  const navigate = useNavigate();
  const [s, setS] = useState<Settings>(DEFAULT_SETTINGS);
  const set = (p: Partial<Settings>) => setS((x) => ({ ...x, ...p }));
  const [rows, setRows] = useState<Opening[]>([{ label: "A1", width: 1200, height: 1400, qty: 4 }, { label: "A2", width: 900, height: 1400, qty: 2 }]);
  const [copied, setCopied] = useState(false);
  const [edited, setEdited] = useState(false);
  const q = useWarmotech(toInput(s, rows));
  const r = q.data;

  const setRow = (i: number, patch: Partial<Opening>) => { setEdited(true); setRows((x) => x.map((o, j) => (j === i ? { ...o, ...patch } : o))); };
  const addRow = () => { setEdited(true); setRows((x) => [...x, { label: `A${x.length + 1}`, width: 1000, height: 1200, qty: 1 }]); };
  const ops = () => rows.filter((o) => o.width > 0 && o.height > 0 && o.qty > 0).map((o) => `${o.label}: ${o.width} × ${o.height} mm × ${o.qty}`);
  const copy = async () => {
    if (!r) return;
    try { await navigator.clipboard.writeText(bomText(r, settingsHead(s, tr), ops(), tr)); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setCopied(false); }
  };
  const openFull = () => {
    // Sample rows are not handed over; edited ones are added to the project there.
    try { localStorage.setItem(HANDOVER_KEY, JSON.stringify({ settings: s, rows: edited ? rows : [] })); } catch { /* storage off: page opens empty */ }
    void navigate({ to: "/warmotech/optimaator" });
  };

  return (
    <section id="optimaator" className="scroll-mt-24 border-y-2 border-border">
      <NoCopy className="container-editorial py-12 md:py-16">
        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{tr(T("Optimaator", "Optimator", "Оптиматор"))}</p>
        <h2 className="mt-1 font-display text-3xl uppercase md:text-4xl">{tr(T("Kui palju profiile ja kinnitusi vaja?", "How many profiles and fixings do I need?", "Сколько нужно профилей и крепежа?"))}</h2>
        <p className="mt-2 max-w-3xl text-base text-foreground/80">{tr(T(
          "Sisesta aknad, vali süsteem ja profiilide pikkused. Arvutame, mitu profiili osta (jäägid kasutatakse ära), ning kruvid ja liimi Warmotechi paigaldusjuhendi järgi.",
          "Enter your windows, pick a system and profile lengths. We work out how many profiles to buy (reusing offcuts), plus screws and adhesive per Warmotech's installation guide.",
          "Введите окна, выберите систему и длины профилей. Рассчитаем, сколько профилей купить (с использованием обрезков), а также шурупы и клей по инструкции Warmotech."))}</p>

        <div className="mt-6"><SystemToggle value={s.system} onChange={(system) => set({ system })} tr={tr} /></div>

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="min-w-0">
            <SettingsFields s={s} set={set} tr={tr} showKerf />
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[420px] text-sm">
                <thead><tr className="border-b-2 border-border text-left text-xs uppercase tracking-widest text-muted-foreground">
                  <th className="py-2 pr-2">{tr(T("Aken", "Window", "Окно"))}</th><th className="px-2">{tr(T("Laius, mm", "Width, mm", "Ширина, мм"))}</th><th className="px-2">{tr(T("Kõrgus, mm", "Height, mm", "Высота, мм"))}</th><th className="px-2">{tr(T("Tk", "Qty", "Шт"))}</th><th />
                </tr></thead>
                <tbody>
                  {rows.map((o, i) => (
                    <tr key={i} className="border-b border-border">
                      <td className="py-2 pr-2"><input aria-label={tr(T("Akna tähis", "Window label", "Обозначение окна"))} value={o.label} onChange={(e) => setRow(i, { label: e.target.value.slice(0, 12) })} className={`${field} w-16`} /></td>
                      <td className="px-2"><input type="number" min={0} aria-label={`${o.label} ${tr(T("laius", "width", "ширина"))}`} value={o.width || ""} onChange={(e) => setRow(i, { width: num(e.target.value) })} className={field} /></td>
                      <td className="px-2"><input type="number" min={0} aria-label={`${o.label} ${tr(T("kõrgus", "height", "высота"))}`} value={o.height || ""} onChange={(e) => setRow(i, { height: num(e.target.value) })} className={field} /></td>
                      <td className="px-2"><input type="number" min={0} aria-label={`${o.label} ${tr(T("kogus", "quantity", "количество"))}`} value={o.qty || ""} onChange={(e) => setRow(i, { qty: num(e.target.value) })} className={`${field} w-16`} /></td>
                      <td className="pl-1 text-right"><button type="button" onClick={() => { setEdited(true); setRows((x) => x.filter((_, j) => j !== i)); }} disabled={rows.length === 1} aria-label={tr(T("Eemalda rida", "Remove row", "Удалить строку"))} className="rounded-sm px-2 py-1 text-lg text-muted-foreground hover:text-foreground disabled:opacity-30">×</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-3 flex flex-wrap gap-3">
              <button type="button" onClick={addRow} className="rounded-sm border-2 border-border px-4 py-2 font-bold uppercase hover:border-accent">+ {tr(T("Lisa aken", "Add window", "Добавить окно"))}</button>
              <button type="button" onClick={openFull} className="rounded-sm border-2 border-foreground px-4 py-2 font-bold uppercase">{tr(T("Suur projekt? Impordi nimekiri →", "Big project? Import a list →", "Большой проект? Импорт списка →"))}</button>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{tr(T(
              "Projekti optimaator loeb Exceli, Wordi, LibreOffice'i, PDF-i, DXF-i ja käsitsi visandi fotod ning annab lõikeplaani ja aruande.",
              "The project optimator reads Excel, Word, LibreOffice, PDF, DXF and photos of hand sketches, and gives a cutting plan and report.",
              "Проектный оптиматор читает Excel, Word, LibreOffice, PDF, DXF и фото эскизов и выдаёт план раскроя и отчёт."))}</p>
          </div>

          <div className="min-w-0 rounded-sm border-2 border-border bg-muted/40 p-5" aria-live="polite" aria-busy={q.isFetching}>
            {r ? (<>
              <Summary r={r} tr={tr} />
              <RecommendedPurchase r={r} s={s} set={set} tr={tr} />
                <CuttingChoices r={r} s={s} set={set} tr={tr} />
              <BomTable bom={r.bom} tr={tr} />
              <div className="mt-4 flex flex-wrap gap-3">
                <button type="button" onClick={copy} className="rounded-sm border-2 border-foreground px-4 py-3 font-bold uppercase">{copied ? tr(T("Kopeeritud ✓", "Copied ✓", "Скопировано ✓")) : tr(T("Kopeeri nimekiri", "Copy list", "Копировать список"))}</button>
                <Link to="/kontakt" className="rounded-sm bg-accent px-4 py-3 font-bold uppercase text-accent-foreground">{tr(T("Küsi pakkumist", "Ask for a quote", "Запросить предложение"))}</Link>
              </div>
            </>) : q.isError ? (
              <p>{tr(T("Arvutus ei õnnestunud. Proovi uuesti.", "The calculation failed. Please try again.", "Расчёт не удался. Попробуйте снова."))}</p>
            ) : (
              <p className="text-muted-foreground">{tr(T("Arvutan…", "Calculating…", "Считаю…"))}</p>
            )}
          </div>
        </div>

        <p className="mt-6 max-w-4xl text-sm text-muted-foreground">
          {tr(T("Esialgne hinnang; lõpliku koguse ja hinna kinnitab müüja. Reeglid: ", "Preliminary estimate; sales confirms the final quantity and price. Rules: ", "Предварительная оценка; окончательное количество и цену подтвердит продавец. Правила: "))}
          <a href={SOURCES[s.system].url} target="_blank" rel="noopener noreferrer" className="underline">{s.system === "pro"
            ? tr(T("PRO/PRO+ paigaldusjuhend 002-MI-2024-07-19", "PRO/PRO+ assembly instructions 002-MI-2024-07-19", "Инструкция по монтажу PRO/PRO+ 002-MI-2024-07-19"))
            : tr(T("M FRAME tehniline leht ja paigaldusjuhend 002-MI-2022-07-26", "M FRAME data sheet and installation manual 002-MI-2022-07-26", "Технический лист и инструкция M FRAME 002-MI-2022-07-26"))} ↗</a>
          {tr(T(". Akna kinnitamine raami külge käib aknatootja juhise järgi ja pole siin arvestatud.", ". Fixing the window to the frame follows the window maker's instructions and is not counted here.", ". Крепление окна к раме — по инструкции производителя окна, здесь не учтено."))}
        </p>
      </NoCopy>
    </section>
  );
}
