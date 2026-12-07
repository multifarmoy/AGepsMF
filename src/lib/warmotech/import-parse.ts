// Turns pasted text, spreadsheet tables and drawing texts into window rows (outer size only).
// Pure and browser-safe: no calculation rules live here.
import type { Opening } from "./types";

export type ImportedOpening = Opening & { needsCheck?: boolean; reason?: string; source?: string; box?: [number, number, number, number] | null };

const X = "[x×*хXХ]"; // latin x, multiply sign, star, cyrillic х
const NUM = String.raw`\d+(?:[.,]\d+)?`;

const toNum = (s: string) => Number(s.replace(/\s/g, "").replace(",", "."));

/** Scale a width/height pair to millimetres and say when the unit was guessed. */
export function toMm(w: number, h: number, unit?: "mm" | "cm" | "m"): { width: number; height: number; reason?: string } {
  const big = Math.max(w, h);
  const u = unit ?? (big < 30 ? "m" : big < 400 ? "cm" : "mm");
  const f = u === "m" ? 1000 : u === "cm" ? 10 : 1;
  const width = Math.round(w * f), height = Math.round(h * f);
  const reason = !unit && u === "cm" ? "unit_cm" : undefined;
  return { width, height, reason };
}

function finish(label: string, w: number, h: number, qty: number, unit?: "mm" | "cm" | "m"): ImportedOpening | null {
  if (!(w > 0 && h > 0)) return null;
  const mm = toMm(w, h, unit);
  const odd = mm.width < 200 || mm.height < 200 || mm.width > 8000 || mm.height > 8000;
  const reason = mm.reason ?? (odd ? "odd_size" : undefined);
  return { label: label.slice(0, 40), width: mm.width, height: mm.height, qty: Math.max(1, Math.min(10000, Math.round(qty) || 1)), ...(reason ? { needsCheck: true, reason } : {}) };
}

const QTY_RE = /(\d{1,4})\s*(?:tk|tükki|pcs|pc|psc|gab|шт|kpl|stk|st|x)\b\.?/i;
const QTY_PREFIX_RE = /(?:^|\s)(?:x|×|kogus|qty|tk|кол-?во|daudz\.?|määrä)\s*[:=]?\s*(\d{1,4})\b/i;

/** One line of free text → a window row, or null when the line has no outer size. */
export function parseLine(raw: string): ImportedOpening | null {
  let line = raw.replace(/\u00a0/g, " ").trim();
  if (!line) return null;
  line = line
    .replace(new RegExp(String.raw`(^|\s)(\d{1,2}) (\d{3})(?=\s*${X})`, "g"), "$1$2$3")
    .replace(new RegExp(String.raw`(${X}\s*)(\d{1,2}) (\d{3})\b`, "g"), "$1$2$3");
  const unitMatch = /\b(mm|cm|m)\b/i.exec(line);
  const unit = unitMatch ? (unitMatch[1].toLowerCase() as "mm" | "cm" | "m") : undefined;

  const size = new RegExp(String.raw`(${NUM})\s*(?:mm|cm|m)?\s*${X}\s*(${NUM})(?:\s*(?:mm|cm|m))?(?:\s*${X}\s*(\d{1,3})(?!\d|[.,]\d))?`).exec(line);
  if (size) {
    const before = line.slice(0, size.index).trim();
    const after = line.slice(size.index + size[0].length);
    let qty = size[3] ? Number(size[3]) : NaN;
    if (Number.isNaN(qty)) {
      const m = QTY_RE.exec(after) ?? QTY_PREFIX_RE.exec(after) ?? QTY_RE.exec(before);
      qty = m ? Number(m[1]) : NaN;
      if (Number.isNaN(qty)) { const lone = /^[\s;,|:\t-]*(\d{1,4})\s*$/.exec(after); if (lone) qty = Number(lone[1]); }
    }
    const label = before.replace(QTY_RE, "").replace(/[;,|:\t]+$/, "").trim().split(/[;,|\t]/)[0].trim();
    return finish(label, toNum(size[1]), toNum(size[2]), Number.isNaN(qty) ? 1 : qty, unit);
  }

  // Delimited values: [label] width height [qty]
  const cells = line.split(/\s*[;|\t]\s*|\s*,\s+|\s{2,}|\s+(?=\d)|(?<=\d)\s+/).map((c) => c.trim()).filter(Boolean);
  const nums: number[] = [];
  const words: string[] = [];
  for (const c of cells) {
    const clean = c.replace(/\s*(mm|cm|m|tk|pcs|шт|gab|kpl)\.?$/i, "");
    if (/^\d+(?:[.,]\d+)?$/.test(clean)) nums.push(toNum(clean)); else if (nums.length === 0) words.push(c);
  }
  if (nums.length < 2) return null;
  const [w, h, q] = nums;
  return finish(words.join(" "), w, h, q !== undefined && Number.isInteger(q) && q <= 10000 ? q : 1, unit);
}

/** Pasted list or text file → rows. Lines without a size (headings, notes) are skipped. */
export function parseOpeningsText(text: string): ImportedOpening[] {
  const lines = text.split(/\r?\n/);
  const first = lines.find((l) => l.trim());
  if (first && /[;\t,]/.test(first) && headerIndex(splitDelimited(first)) ) {
    return parseOpeningsTable(lines.filter((l) => l.trim()).map(splitDelimited));
  }
  return lines.map(parseLine).filter((r): r is ImportedOpening => r !== null);
}

function splitDelimited(line: string): string[] {
  const d = line.includes("\t") ? "\t" : line.includes(";") ? ";" : ",";
  return line.split(d).map((c) => c.replace(/^"|"$/g, "").trim());
}

const HEAD = {
  label: /^(tähis|tahis|tunnus|nimetus|nimi|label|mark|marking|code|kood|id|pos|pos\.|position|nr|no|№|обозн|позиция|поз|marķ|apzīm|tyyppi|type|tüüp|name|aken|window|окно|logs)\b/i,
  width: /(laius|width|ширина|platums|leveys|breite|^b\b|^w\b|^l\b|^lai\b)/i,
  height: /(kõrgus|korgus|height|высота|augstums|korkeus|höhe|^h\b|^k\b)/i,
  qty: /(kogus|^tk\b|qty|quantity|pcs|count|кол|шт|daudz|gab|määrä|kpl|anzahl|stk|amount)/i,
  size: /(mõõt|moot|mõõdud|size|dimension|размер|izmēr|koko|ava|opening|w\s*x\s*h|l\s*x\s*k)/i,
};

function headerIndex(row: string[]): { label: number; width: number; height: number; qty: number; size: number } | null {
  const find = (re: RegExp) => row.findIndex((c) => re.test(c.trim()));
  const width = find(HEAD.width), height = find(HEAD.height), size = find(HEAD.size);
  if ((width < 0 || height < 0) && size < 0) return null;
  return { label: find(HEAD.label), width, height, qty: find(HEAD.qty), size };
}

const unitOf = (cell: string | undefined): "mm" | "cm" | "m" | undefined => {
  const m = cell ? /\((mm|cm|m)\)|\b(mm|cm|m)\b/i.exec(cell) : null;
  return m ? ((m[1] ?? m[2]).toLowerCase() as "mm" | "cm" | "m") : undefined;
};

/** Spreadsheet / document table → rows. Uses the header row when one is found, otherwise reads row by row. */
export function parseOpeningsTable(rows: string[][]): ImportedOpening[] {
  const cells = rows.map((r) => r.map((c) => String(c ?? "").trim()));
  let hi = -1, head: ReturnType<typeof headerIndex> = null;
  for (let i = 0; i < Math.min(cells.length, 20) && !head; i++) { head = headerIndex(cells[i]); if (head) hi = i; }
  if (!head) return cells.map((r) => parseLine(r.filter(Boolean).join("; "))).filter((r): r is ImportedOpening => r !== null);
  const unit = unitOf(cells[hi][head.width]) ?? unitOf(cells[hi][head.size]);
  const out: ImportedOpening[] = [];
  for (const r of cells.slice(hi + 1)) {
    if (!r.some(Boolean)) continue;
    const label = head.label >= 0 ? r[head.label] ?? "" : "";
    const qtyCell = head.qty >= 0 ? r[head.qty] : "";
    const qty = qtyCell && /\d/.test(qtyCell) ? toNum(qtyCell.replace(/[^\d.,]/g, "")) : 1;
    let row: ImportedOpening | null = null;
    if (head.width >= 0 && head.height >= 0 && /\d/.test(r[head.width] ?? "") && /\d/.test(r[head.height] ?? "")) {
      row = finish(label, toNum((r[head.width] ?? "").replace(/[^\d.,]/g, "")), toNum((r[head.height] ?? "").replace(/[^\d.,]/g, "")), qty, unit);
    } else if (head.size >= 0 && r[head.size]) {
      const p = parseLine(r[head.size]);
      if (p) row = { ...p, label: label || p.label, qty: qtyCell ? Math.max(1, Math.round(qty) || 1) : p.qty };
    }
    if (row) out.push(row);
  }
  return out;
}

/** Text of a DXF drawing: TEXT/MTEXT/ATTRIB values, which is where window schedules and size tags live. */
export function dxfTexts(dxf: string): string[] {
  const lines = dxf.split(/\r?\n/);
  const out: string[] = [];
  let entity = "";
  for (let i = 0; i + 1 < lines.length; i += 2) {
    const code = lines[i].trim(), value = lines[i + 1];
    if (code === "0") entity = value.trim();
    else if ((code === "1" || code === "3") && /^(TEXT|MTEXT|ATTRIB|ATTDEF)$/.test(entity)) {
      out.push(value.replace(/\\P/g, "\n").replace(/\\[A-Za-z][^;]*;/g, "").replace(/[{}]/g, "").trim());
    }
  }
  return out.filter(Boolean);
}
