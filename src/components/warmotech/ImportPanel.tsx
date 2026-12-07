import { useServerFn } from "@tanstack/react-start";
import { useRef, useState } from "react";
import { T, field, num } from "@/components/warmotech/shared";
import { useT, useTr, type Tri } from "@/lib/i18n";
import { ACCEPT, readImportFile } from "@/lib/warmotech/import-files";
import { parseOpeningsText, type ImportedOpening } from "@/lib/warmotech/import-parse";
import { scanWindowListFn } from "@/lib/warmotech/warmotech.functions";

type Pending = ImportedOpening & { key: string; include: boolean; preview?: string; page?: number | null };
type Status = { key: string; name: string; state: "reading" | "ai" | "done" | "error"; found?: number; message?: string; aiText?: string };

const MAX_FILES = 8;

const MSG: Record<string, Tri> = {
  limit_hour: T("Tunni piir on täis (3 faili tunnis). Proovi hiljem või saada fail müüjale.", "Hourly limit reached (3 files per hour). Try later or send the file to sales.", "Лимит в час исчерпан (3 файла в час). Попробуйте позже или отправьте файл продавцу."),
  limit_day: T("Päeva piir on täis (6 faili päevas). Saada fail müüjale.", "Daily limit reached (6 files per day). Send the file to sales.", "Дневной лимит исчерпан (6 файлов в день). Отправьте файл продавцу."),
  limit_site: T("AI-lugeja on täna hõivatud. Proovi homme või saada fail müüjale.", "The AI reader is busy today. Try tomorrow or send the file to sales.", "AI-чтение сегодня перегружено. Попробуйте завтра или отправьте файл продавцу."),
  paused: T("AI-lugeja on ajutiselt peatatud. Saada fail müüjale.", "The AI reader is paused for now. Send the file to sales.", "AI-чтение временно остановлено. Отправьте файл продавцу."),
  failed: T("Faili ei õnnestunud lugeda.", "Could not read the file.", "Не удалось прочитать файл."),
  empty: T("Avasid ei leitud.", "No openings found.", "Проёмы не найдены."),
  dwg: T("DWG-d ei saa otse lugeda — salvesta joonis DXF- või PDF-failina.", "DWG can't be read directly — save the drawing as DXF or PDF.", "DWG не читается напрямую — сохраните чертёж как DXF или PDF."),
  doc: T("Vana .doc-vormingut ei saa lugeda — salvesta DOCX- või PDF-failina.", "Old .doc files can't be read — save as DOCX or PDF.", "Старый формат .doc не читается — сохраните как DOCX или PDF."),
  image: T("Pilti ei saanud avada — salvesta see JPG-failina.", "Could not open the picture — save it as JPG.", "Не удалось открыть изображение — сохраните его как JPG."),
  too_big: T("PDF on üle 10 MB — jaga see väiksemateks osadeks.", "The PDF is over 10 MB — split it into smaller parts.", "PDF больше 10 МБ — разделите его на части."),
  unknown: T("Seda failitüüpi ei toeta.", "This file type is not supported.", "Этот тип файла не поддерживается."),
  none_local: T("Mõõte ei leitud. Proovi AI-lugejaga.", "No sizes found. Try the AI reader.", "Размеры не найдены. Попробуйте AI-чтение."),
};
export const REASON: Record<string, Tri> = {
  unit_cm: T("Ühik arvatud sentimeetriteks — kontrolli.", "Unit assumed to be centimetres — check.", "Единица принята за сантиметры — проверьте."),
  odd_size: T("Ebatavaline mõõt — kontrolli.", "Unusual size — check.", "Необычный размер — проверьте."),
};

function Crop({ src, box }: { src: string; box: [number, number, number, number] }) {
  const pad = 30;
  const x0 = Math.max(0, box[0] - pad), y0 = Math.max(0, box[1] - pad), x1 = Math.min(1000, box[2] + pad), y1 = Math.min(1000, box[3] + pad);
  const w = Math.max(20, x1 - x0), h = Math.max(20, y1 - y0);
  return (
    <div aria-hidden className="h-14 w-24 shrink-0 rounded-sm border border-border bg-no-repeat"
      style={{ backgroundImage: `url(${src})`, backgroundSize: `${(1000 / w) * 100}% ${(1000 / h) * 100}%`, backgroundPosition: `${w >= 1000 ? 0 : (x0 / (1000 - w)) * 100}% ${h >= 1000 ? 0 : (y0 / (1000 - h)) * 100}%` }} />
  );
}

/** Reads window lists from files or pasted text, shows what was found for checking, then adds the rows. */
export function ImportPanel({ onAdd }: { onAdd: (rows: ImportedOpening[]) => void }) {
  const tr = useTr();
  const { lang } = useT();
  const scan = useServerFn(scanWindowListFn);
  const input = useRef<HTMLInputElement>(null);
  const [paste, setPaste] = useState("");
  const [note, setNote] = useState("");
  const [status, setStatus] = useState<Status[]>([]);
  const [pending, setPending] = useState<Pending[]>([]);
  const [drag, setDrag] = useState(false);
  const busy = status.some((s) => s.state === "reading" || s.state === "ai");

  const put = (key: string, patch: Partial<Status>) => setStatus((x) => x.map((s) => (s.key === key ? { ...s, ...patch } : s)));
  const addPending = (rows: (ImportedOpening & { preview?: string; page?: number | null })[], source: string) =>
    setPending((x) => [...x, ...rows.map((r, i) => ({ ...r, source: r.source ?? source, key: `${source}-${Date.now()}-${i}`, include: true }))]);

  const runAi = async (key: string, name: string, body: { file?: { name: string; dataUrl: string }; text?: string }, preview?: string) => {
    put(key, { state: "ai", message: undefined });
    try {
      const res = await scan({ data: { ...body, note, lang } });
      if ("code" in res && res.code) {
        put(key, { state: "error", message: res.code === "empty" && res.notes ? res.notes : tr(MSG[res.code] ?? MSG.failed) });
        return;
      }
      addPending(res.openings.map((o) => ({ ...o, reason: o.reason ?? undefined, preview })), name);
      put(key, { state: "done", found: res.openings.length, message: res.notes || undefined });
    } catch {
      put(key, { state: "error", message: tr(MSG.failed) });
    }
  };

  const onFiles = async (list: FileList | File[]) => {
    const files = [...list].slice(0, MAX_FILES);
    const items = files.map((f, i) => ({ f, key: `${f.name}-${Date.now()}-${i}` }));
    setStatus((x) => [...x, ...items.map(({ f, key }) => ({ key, name: f.name, state: "reading" as const }))]);
    for (const { f, key } of items) {
      try {
        const read = await readImportFile(f);
        if (read.kind === "error") put(key, { state: "error", message: tr(MSG[read.reason]) });
        else if (read.kind === "rows") {
          if (read.rows.length) { addPending(read.rows, f.name); put(key, { state: "done", found: read.rows.length }); }
          else put(key, { state: "error", message: tr(MSG.none_local), aiText: read.text.trim() ? read.text : undefined });
        } else await runAi(key, f.name, { file: { name: f.name, dataUrl: read.dataUrl } }, read.preview);
      } catch {
        put(key, { state: "error", message: tr(MSG.failed) });
      }
    }
  };

  const readPaste = () => {
    const rows = parseOpeningsText(paste);
    const key = `paste-${Date.now()}`;
    const name = tr(T("Kleebitud tekst", "Pasted text", "Вставленный текст"));
    if (rows.length) { addPending(rows, name); setStatus((x) => [...x, { key, name, state: "done", found: rows.length }]); setPaste(""); }
    else setStatus((x) => [...x, { key, name, state: "error", message: tr(MSG.none_local), aiText: paste }]);
  };

  const setP = (key: string, patch: Partial<Pending>) => setPending((x) => x.map((p) => (p.key === key ? { ...p, ...patch } : p)));
  const chosen = pending.filter((p) => p.include);

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); void onFiles(e.dataTransfer.files); }}
        className={`rounded-sm border-2 border-dashed p-5 text-center transition-colors ${drag ? "border-accent bg-accent/10" : "border-border"}`}
      >
        <p className="font-semibold">{tr(T("Lohista failid siia või", "Drop files here or", "Перетащите файлы сюда или"))}{" "}
          <button type="button" onClick={() => input.current?.click()} className="font-bold uppercase underline">{tr(T("vali failid", "choose files", "выберите файлы"))}</button>
        </p>
        <p className="mt-1 text-sm text-muted-foreground">{tr(T(
          "Excel, LibreOffice (ODS, ODT), Word (DOCX), CSV/TXT ja DXF loeme kohe. PDF-joonised, spetsifikatsioonid ning visandi- ja ehitusfotod loeb AI. Kuni 8 faili korraga.",
          "Excel, LibreOffice (ODS, ODT), Word (DOCX), CSV/TXT and DXF are read instantly. PDF drawings, specifications and photos of sketches or the site are read by AI. Up to 8 files at once.",
          "Excel, LibreOffice (ODS, ODT), Word (DOCX), CSV/TXT и DXF читаются сразу. PDF-чертежи, спецификации и фото эскизов или объекта читает AI. До 8 файлов за раз."))}</p>
        <input ref={input} type="file" multiple accept={ACCEPT} className="sr-only" aria-label={tr(T("Vali failid", "Choose files", "Выберите файлы"))}
          onChange={(e) => { if (e.target.files) void onFiles(e.target.files); e.target.value = ""; }} />
      </div>

      <label className="block text-sm font-semibold">{tr(T("Mõõtkava vihje AI-le (valikuline)", "Scale hint for the AI (optional)", "Подсказка масштаба для AI (необязательно)"))}
        <input value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} className={`${field} mt-1 font-normal`}
          placeholder={tr(T("nt „välisukse kõrgus on 2100 mm“", "e.g. “the front door is 2100 mm high”", "напр. «высота входной двери 2100 мм»"))} />
      </label>

      <details className="rounded-sm border border-border p-3">
        <summary className="cursor-pointer font-semibold">{tr(T("Kleebi nimekiri tekstina", "Paste a list as text", "Вставить список текстом"))}</summary>
        <textarea value={paste} onChange={(e) => setPaste(e.target.value)} rows={6} className={`${field} mt-2 font-mono text-sm`}
          placeholder={"A1 1200x1400 4 tk\nA2; 900; 1400; 2\nB1 1,0 x 2,1 m"} />
        <button type="button" onClick={readPaste} disabled={!paste.trim()} className="mt-2 rounded-sm border-2 border-foreground px-4 py-2 font-bold uppercase disabled:opacity-40">{tr(T("Loe tekst", "Read text", "Прочитать"))}</button>
      </details>

      <p className="text-xs text-muted-foreground">{tr(T(
        "Loeme ainult avade välismõõdud ja kogused — avamisviisi, klaase ega furnituuri pole vaja. AI-lugeja: kuni 3 faili tunnis ja 6 päevas.",
        "We read only outer opening sizes and quantities — no opening type, glass or hardware needed. AI reader: up to 3 files per hour and 6 per day.",
        "Читаем только наружные размеры проёмов и количество — тип открывания, стекло и фурнитура не нужны. AI-чтение: до 3 файлов в час и 6 в день."))}</p>

      {status.length > 0 && (
        <ul className="space-y-1 text-sm" aria-live="polite">
          {status.map((s) => (
            <li key={s.key} className="flex flex-wrap items-baseline gap-x-2">
              <b className="break-all">{s.name}</b>
              <span className={s.state === "error" ? "text-destructive" : "text-muted-foreground"}>
                {s.state === "reading" ? tr(T("loen…", "reading…", "читаю…"))
                  : s.state === "ai" ? tr(T("AI loeb… (kuni minut)", "AI is reading… (up to a minute)", "AI читает… (до минуты)"))
                  : s.state === "done" ? `${tr(T("leitud", "found", "найдено"))} ${s.found}${s.message ? ` — ${s.message}` : ""}`
                  : s.message}
              </span>
              {s.state === "error" && s.aiText && (
                <button type="button" disabled={busy} onClick={() => void runAi(s.key, s.name, { text: s.aiText!.slice(0, 60000) })} className="font-bold uppercase underline disabled:opacity-40">{tr(T("Proovi AI-ga", "Try with AI", "Попробовать с AI"))}</button>
              )}
            </li>
          ))}
        </ul>
      )}

      {pending.length > 0 && (
        <div className="rounded-sm border-2 border-accent p-4">
          <h3 className="font-display text-xl uppercase">{tr(T("Kontrolli leitud aknaid", "Check the windows found", "Проверьте найденные окна"))}</h3>
          <p className="text-sm text-muted-foreground">{tr(T("Märgitud read vajavad kontrolli. Paranda mõõdud enne lisamist.", "Flagged rows need checking. Fix sizes before adding.", "Отмеченные строки нужно проверить. Исправьте размеры перед добавлением."))}</p>
          <div className="mt-3 max-h-[28rem] overflow-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead><tr className="border-b-2 border-border text-left text-xs uppercase tracking-widest text-muted-foreground">
                <th className="py-2 pr-2" />{[T("Tähis", "Label", "Обозн."), T("Laius, mm", "Width, mm", "Ширина, мм"), T("Kõrgus, mm", "Height, mm", "Высота, мм"), T("Tk", "Qty", "Шт"), T("Allikas", "Source", "Источник")].map((h, i) => <th key={i} className="px-2">{tr(h)}</th>)}
              </tr></thead>
              <tbody>
                {pending.map((p) => (
                  <tr key={p.key} className={`border-b border-border align-top ${p.needsCheck ? "bg-sky/30" : ""}`}>
                    <td className="py-2 pr-2"><input type="checkbox" checked={p.include} onChange={(e) => setP(p.key, { include: e.target.checked })} aria-label={tr(T("Lisa see rida", "Add this row", "Добавить строку"))} className="h-5 w-5" /></td>
                    <td className="px-2"><input value={p.label} onChange={(e) => setP(p.key, { label: e.target.value.slice(0, 40) })} className={`${field} w-20`} aria-label={tr(T("Tähis", "Label", "Обозначение"))} /></td>
                    <td className="px-2"><input type="number" value={p.width || ""} onChange={(e) => setP(p.key, { width: num(e.target.value), needsCheck: false })} className={`${field} w-24`} aria-label={tr(T("Laius", "Width", "Ширина"))} /></td>
                    <td className="px-2"><input type="number" value={p.height || ""} onChange={(e) => setP(p.key, { height: num(e.target.value), needsCheck: false })} className={`${field} w-24`} aria-label={tr(T("Kõrgus", "Height", "Высота"))} /></td>
                    <td className="px-2"><input type="number" value={p.qty || ""} onChange={(e) => setP(p.key, { qty: num(e.target.value) })} className={`${field} w-16`} aria-label={tr(T("Kogus", "Quantity", "Количество"))} /></td>
                    <td className="px-2 text-xs">
                      <div className="flex gap-2">
                        {p.preview && p.box && <Crop src={p.preview} box={p.box} />}
                        <div>
                          <div className="break-all text-muted-foreground">{p.source}{p.page ? ` · ${tr(T("lk", "p.", "стр."))} ${p.page}` : ""}</div>
                          {p.needsCheck && <div className="font-semibold">{p.reason ? (REASON[p.reason] ? tr(REASON[p.reason]) : p.reason) : tr(REASON.odd_size)}</div>}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" disabled={!chosen.length} onClick={() => { onAdd(chosen.map(({ key: _k, include: _i, preview: _p, page: _pg, box: _b, ...r }) => r)); setPending([]); setStatus([]); }}
              className="rounded-sm bg-accent px-4 py-3 font-bold uppercase text-accent-foreground disabled:opacity-40">
              {tr(T(`Lisa ${chosen.length} rida nimekirja`, `Add ${chosen.length} rows to the list`, `Добавить строк: ${chosen.length}`))}
            </button>
            <button type="button" onClick={() => { setPending([]); setStatus([]); }} className="rounded-sm border-2 border-border px-4 py-3 font-bold uppercase">{tr(T("Loobu", "Cancel", "Отмена"))}</button>
          </div>
        </div>
      )}
    </div>
  );
}
