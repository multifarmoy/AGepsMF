// Self-contained: the single result document of the building calculator (technical summary → BOM with prices → VAT total).
import { useEffect, useRef, useState } from "react";
import { buildProjectHtml, type ReportInput } from "./report";
import { VAT_PCT, bomTotals, type PriceLine } from "./pricing";
import { makeTx, type CalcLang } from "./SimpleEstimate";

const eur = (v: number) => v.toLocaleString("et-EE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
const qtyFmt = (v: number) => (Number.isFinite(v) ? v.toLocaleString("et-EE", { maximumFractionDigits: 2 }) : "…");
const cell = "h-10 w-full min-w-0 rounded-sm border-2 border-border bg-background px-2 text-right font-bold tabular-nums";
const xBtn = "h-8 w-8 shrink-0 rounded-sm border-2 border-border font-black hover:bg-muted";

export function ProjectReport({ technical, building, lines, notes, onQuote, canQuote, onRemoveLine, lang }: {
  technical: [string, string][]; building: ReportInput | null; lines: PriceLine[]; notes: string[]; onQuote: () => void; canQuote: boolean; onRemoveLine: (id: string) => void; lang?: CalcLang;
}) {
  const tx = makeTx(lang);
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [extra, setExtra] = useState<PriceLine[]>([
    { id: "x1", name: tx("Transport", "Transport", "Транспорт", "Transports"), qty: 1, unit: "tk", price: NaN },
    { id: "x2", name: tx("Paigaldustöö", "Installation", "Монтаж", "Montāža"), qty: 1, unit: "tk", price: NaN },
  ]);
  const [preview, setPreview] = useState<string | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const all = [...lines.map((l) => ({ ...l, price: prices[l.id] ?? NaN })), ...extra];
  const t = bomTotals(all);
  const sumOf = (id: string) => t.rows.find((r) => r.id === id)?.sum ?? 0;
  const setExtraField = (id: string, patch: Partial<PriceLine>) => setExtra((x) => x.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  const priceInput = (id: string, value: number, onChange: (v: number) => void) => (
    <input type="number" inputMode="decimal" min={0} step={0.01} placeholder="€" aria-label={tx("Ühikuhind km-ta", "Unit price excl. VAT", "Цена за единицу без НДС", "Vienības cena bez PVN")} value={Number.isFinite(value) ? value : ""}
      onChange={(e) => onChange(e.target.value === "" ? NaN : Math.max(0, Number(e.target.value)))} className={cell} key={id} />
  );
  const date = new Date().toISOString().slice(0, 10);
  const html = () => buildProjectHtml({ date, title: building?.address ?? "Soojustuse projekt", technical, building, bom: t, vatPct: VAT_PCT, notes });

  const download = () => {
    const url = URL.createObjectURL(new Blob([html()], { type: "text/html;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = `estplast-projekt-${date}.html`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
  };
  useEffect(() => {
    if (preview === null) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setPreview(null); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [preview]);

  return (
    <section aria-labelledby="project-report" className="rounded-sm border-2 border-primary bg-card p-4 md:p-6">
      <p className="text-xs font-bold uppercase text-accent">{tx("Samm 3 · tulemus", "Step 3 · result", "Шаг 3 · результат", "3. solis · rezultāts")}</p>
      <h2 id="project-report" className="mt-1 text-2xl font-black uppercase sm:text-3xl">{tx("Projekt ja materjalide nimekiri", "Project and bill of materials", "Проект и список материалов", "Projekts un materiālu saraksts")}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{tx(`Üks dokument: tehnilised näitajad, kogused ja sinu hinnad. Sisesta ühikuhinnad (km-ta) — summa ja käibemaks ${VAT_PCT}% arvutatakse.`, `One document: technical figures, quantities and your prices. Enter unit prices (excl. VAT) — the total and ${VAT_PCT}% VAT are calculated.`, `Один документ: технические данные, количества и ваши цены. Введите цены за единицу (без НДС) — сумма и НДС ${VAT_PCT}% рассчитываются.`, `Viens dokuments: tehniskie dati, daudzumi un jūsu cenas. Ievadiet vienību cenas (bez PVN) — summa un PVN ${VAT_PCT}% tiek aprēķināti.`)}</p>

      <h3 className="mt-5 text-sm font-bold uppercase tracking-widest text-muted-foreground">{tx("Tehniline kokkuvõte", "Technical summary", "Техническая сводка", "Tehniskais kopsavilkums")}</h3>
      <dl className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
        {technical.map(([k, v]) => <div key={k} className="flex justify-between gap-3 border-b border-border py-1"><dt className="text-muted-foreground">{k}</dt><dd className="text-right font-bold">{v}</dd></div>)}
      </dl>

      <h3 className="mt-6 text-sm font-bold uppercase tracking-widest text-muted-foreground">{tx("Materjalid ja hinnad", "Materials and prices", "Материалы и цены", "Materiāli un cenas")}</h3>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[600px] text-sm">
          <thead><tr className="border-b-2 border-border text-left text-xs uppercase text-muted-foreground"><th className="py-2">{tx("Toode", "Product", "Товар", "Produkts")}</th><th className="w-28 text-right">{tx("Kogus", "Quantity", "Количество", "Daudzums")}</th><th className="w-32 text-right">{tx("Ühikuhind", "Unit price", "Цена ед.", "Vienības cena")}</th><th className="w-28 text-right">{tx("Summa", "Sum", "Сумма", "Summa")}</th><th className="w-10"><span className="sr-only">{tx("Eemalda", "Remove", "Удалить", "Noņemt")}</span></th></tr></thead>
          <tbody>
            {lines.map((l) => (
              <tr key={l.id} className="border-b border-border">
                <td className="py-2 pr-2">{l.tag && <span className="mr-2 rounded-sm bg-muted px-1.5 py-0.5 text-xs font-bold uppercase">{l.tag}</span>}<b>{l.name}</b>{l.note && <span className="block text-xs text-muted-foreground">{l.note}</span>}</td>
                <td className="text-right font-bold tabular-nums">{qtyFmt(l.qty)} {l.unit}</td>
                <td className="pl-2">{priceInput(l.id, prices[l.id] ?? NaN, (v) => setPrices((p) => ({ ...p, [l.id]: v })))}</td>
                <td className="text-right font-bold tabular-nums">{sumOf(l.id) ? eur(sumOf(l.id)) : "—"}</td>
                <td className="pl-2 text-right"><button type="button" aria-label={`${tx("Eemalda rida", "Remove row", "Удалить строку", "Noņemt rindu")}: ${l.name}`} onClick={() => onRemoveLine(l.id)} className={xBtn}>×</button></td>
              </tr>
            ))}
            {extra.map((l) => (
              <tr key={l.id} className="border-b border-border">
                <td className="py-2 pr-2"><input aria-label={tx("Rea nimetus", "Row name", "Название строки", "Rindas nosaukums")} value={l.name} onChange={(e) => setExtraField(l.id, { name: e.target.value })} className="h-10 w-full rounded-sm border-2 border-border bg-background px-2 font-bold" /></td>
                <td><span className="flex items-center gap-1 pl-2"><input type="number" min={0} step={1} aria-label={tx("Kogus", "Quantity", "Количество", "Daudzums")} value={l.qty} onChange={(e) => setExtraField(l.id, { qty: Math.max(0, Number(e.target.value) || 0) })} className={cell} /><span className="text-xs">{l.unit}</span></span></td>
                <td className="pl-2">{priceInput(l.id, l.price, (v) => setExtraField(l.id, { price: v }))}</td>
                <td className="text-right font-bold tabular-nums">{sumOf(l.id) ? eur(sumOf(l.id)) : "—"}</td>
                <td className="pl-2 text-right"><button type="button" aria-label={`${tx("Eemalda rida", "Remove row", "Удалить строку", "Noņemt rindu")}: ${l.name}`} onClick={() => setExtra((x) => x.filter((r) => r.id !== l.id))} className={xBtn}>×</button></td>
              </tr>
            ))}
          </tbody>
          <tfoot className="text-base">
            <tr><td colSpan={3} className="pt-3 text-right">{tx("Kokku km-ta", "Total excl. VAT", "Итого без НДС", "Kopā bez PVN")}</td><td className="pt-3 text-right font-bold tabular-nums">{eur(t.net)}</td><td /></tr>
            <tr><td colSpan={3} className="text-right">{tx("Käibemaks", "VAT", "НДС", "PVN")} {VAT_PCT}%</td><td className="text-right tabular-nums">{eur(t.vat)}</td><td /></tr>
            <tr className="text-lg"><td colSpan={3} className="pt-1 text-right font-black uppercase">{tx("Kokku", "Total", "Итого", "Kopā")}</td><td className="pt-1 text-right font-black tabular-nums" data-testid="bom-total">{eur(t.total)}</td><td /></tr>
          </tfoot>
        </table>
      </div>
      <button type="button" onClick={() => setExtra((x) => [...x, { id: `x${Date.now()}`, name: tx("Lisarida", "Extra row", "Доп. строка", "Papildu rinda"), qty: 1, unit: "tk", price: NaN }])} className="mt-3 h-11 rounded-sm border-2 border-dashed border-border px-4 text-sm font-bold hover:bg-muted">+ {tx("Lisa rida", "Add row", "Добавить строку", "Pievienot rindu")}</button>

      {notes.length > 0 && <ul className="mt-4 list-disc space-y-1 pl-5 text-xs text-muted-foreground">{notes.map((n) => <li key={n}>{n}</li>)}</ul>}

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <button type="button" onClick={onQuote} disabled={!canQuote} className="h-14 rounded-sm bg-primary text-base font-black uppercase text-primary-foreground disabled:opacity-50">{tx("Kanna päringusse", "Add to enquiry", "Внести в запрос", "Pievienot pieprasījumam")}</button>
        <button type="button" onClick={download} className="h-14 rounded-sm border-2 border-foreground text-base font-black uppercase">{tx("Laadi alla / prindi PDF", "Download / print PDF", "Скачать / печать PDF", "Lejupielādēt / drukāt PDF")}</button>
        <button type="button" onClick={() => setPreview(html())} className="h-14 rounded-sm border-2 border-border text-base font-black uppercase hover:bg-muted">{tx("Raporti eelvaade", "Report preview", "Предпросмотр отчёта", "Atskaites priekšskatījums")}</button>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{tx("Saada päring otse ESTplastile. Koondraport eelvaatena, Prindi ja Salvesta PDF-ina.", "Send the enquiry straight to ESTplast. Preview the summary report, print it or save it as PDF.", "Отправьте запрос напрямую в ESTplast. Просмотрите сводный отчёт, распечатайте или сохраните в PDF.", "Nosūtiet pieprasījumu tieši ESTplast. Priekšskatiet kopsavilkuma atskaiti, izdrukājiet vai saglabājiet PDF.")}</p>

      {preview !== null && (
        <div role="dialog" aria-modal="true" aria-label={tx("Raporti eelvaade", "Report preview", "Предпросмотр отчёта", "Atskaites priekšskatījums")} className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/60 p-2 sm:p-6" onClick={(e) => { if (e.target === e.currentTarget) setPreview(null); }}>
          <div className="flex h-full w-full max-w-4xl flex-col overflow-hidden rounded-sm border-2 border-border bg-background">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b-2 border-border p-2 sm:flex">
              <p className="min-w-0 truncate px-2 font-black uppercase sm:flex-1">{tx("Raporti eelvaade", "Report preview", "Предпросмотр отчёта", "Atskaites priekšskatījums")}</p>
              <div className="flex shrink-0 gap-2">
                <button type="button" onClick={() => frame.current?.contentWindow?.print()} className="h-10 rounded-sm bg-primary px-3 text-sm font-black uppercase text-primary-foreground">{tx("Prindi / PDF", "Print / PDF", "Печать / PDF", "Drukāt / PDF")}</button>
                <button type="button" onClick={download} className="hidden h-10 rounded-sm border-2 border-foreground px-3 text-sm font-black uppercase sm:block">{tx("Laadi alla", "Download", "Скачать", "Lejupielādēt")}</button>
                <button type="button" autoFocus onClick={() => setPreview(null)} className="h-10 rounded-sm border-2 border-border px-3 text-sm font-black uppercase">{tx("Sulge", "Close", "Закрыть", "Aizvērt")}</button>
              </div>
            </div>
            <iframe ref={frame} title={tx("Raporti eelvaade", "Report preview", "Предпросмотр отчёта", "Atskaites priekšskatījums")} srcDoc={preview} className="min-h-0 w-full flex-1 bg-white" />
          </div>
        </div>
      )}
    </section>
  );
}
