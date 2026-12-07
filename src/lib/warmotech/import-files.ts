// Reads an uploaded window list in the browser. Spreadsheets, Word/LibreOffice documents, text and DXF are read
// locally (free, instant); PDFs and photos/sketches go to the AI reader. Heavy readers load only when needed.
import { compressImage } from "@/lib/compress-image";
import { dxfTexts, parseOpeningsTable, parseOpeningsText, type ImportedOpening } from "./import-parse";

export type FileRead =
  | { kind: "rows"; rows: ImportedOpening[]; text: string }
  | { kind: "ai"; dataUrl: string; preview?: string }
  | { kind: "error"; reason: "dwg" | "doc" | "image" | "too_big" | "unknown" };

export const ACCEPT = ".csv,.txt,.tsv,.xlsx,.xls,.xlsm,.ods,.docx,.odt,.pdf,.jpg,.jpeg,.png,.webp,.heic,.heif,.dxf,.dwg,.doc";
const MAX_PDF = 10 * 1024 * 1024;

const ext = (name: string) => name.toLowerCase().split(".").pop() ?? "";

const readDataUrl = (file: Blob) => new Promise<string>((resolve, reject) => {
  const r = new FileReader();
  r.onload = () => resolve(String(r.result));
  r.onerror = () => reject(r.error);
  r.readAsDataURL(file);
});

async function zipXml(file: File, path: string): Promise<Document | null> {
  const { unzipSync, strFromU8 } = await import("fflate");
  const files = unzipSync(new Uint8Array(await file.arrayBuffer()), { filter: (f) => f.name === path });
  const xml = files[path];
  return xml ? new DOMParser().parseFromString(strFromU8(xml), "application/xml") : null;
}

/** Tables and paragraphs of a .docx (w:) or .odt (table:/text:) document. */
async function documentTables(file: File, odt: boolean): Promise<{ tables: string[][][]; text: string }> {
  const doc = await zipXml(file, odt ? "content.xml" : "word/document.xml");
  if (!doc) return { tables: [], text: "" };
  const [tbl, tr, tc, p] = odt ? ["table:table", "table:table-row", "table:table-cell", "text:p"] : ["w:tbl", "w:tr", "w:tc", "w:p"];
  const tables = [...doc.getElementsByTagName(tbl)].map((t) =>
    [...t.getElementsByTagName(tr)].map((row) => [...row.getElementsByTagName(tc)].map((cell) => (cell.textContent ?? "").trim())));
  const text = [...doc.getElementsByTagName(p)].map((x) => x.textContent ?? "").join("\n");
  return { tables, text };
}

export async function readImportFile(file: File): Promise<FileRead> {
  const e = ext(file.name);
  if (e === "dwg") return { kind: "error", reason: "dwg" };
  if (e === "doc") return { kind: "error", reason: "doc" };
  if (["csv", "txt", "tsv"].includes(e)) {
    const text = await file.text();
    return { kind: "rows", rows: parseOpeningsText(text), text };
  }
  if (e === "dxf") {
    const text = dxfTexts(await file.text()).join("\n");
    return { kind: "rows", rows: parseOpeningsText(text), text };
  }
  if (["xlsx", "xls", "xlsm", "ods"].includes(e)) {
    const XLSX = await import("xlsx");
    const wb = XLSX.read(new Uint8Array(await file.arrayBuffer()), { type: "array" });
    const rows: ImportedOpening[] = [];
    const texts: string[] = [];
    for (const name of wb.SheetNames) {
      const sheet = XLSX.utils.sheet_to_json<string[]>(wb.Sheets[name], { header: 1, raw: false, defval: "" });
      rows.push(...parseOpeningsTable(sheet).map((r) => ({ ...r, source: `${file.name} · ${name}` })));
      texts.push(`# ${name}\n` + XLSX.utils.sheet_to_csv(wb.Sheets[name], { FS: ";" }));
    }
    return { kind: "rows", rows, text: texts.join("\n").slice(0, 60_000) };
  }
  if (e === "docx" || e === "odt") {
    const { tables, text } = await documentTables(file, e === "odt");
    const rows = tables.flatMap((t) => parseOpeningsTable(t));
    return { kind: "rows", rows: rows.length ? rows : parseOpeningsText(text), text: [text, ...tables.map((t) => t.map((r) => r.join("; ")).join("\n"))].join("\n").slice(0, 60_000) };
  }
  if (e === "pdf" || file.type === "application/pdf") {
    if (file.size > MAX_PDF) return { kind: "error", reason: "too_big" };
    return { kind: "ai", dataUrl: (await readDataUrl(file)).replace(/^data:[^;]*;/, "data:application/pdf;") };
  }
  if (file.type.startsWith("image/") || ["jpg", "jpeg", "png", "webp", "heic", "heif"].includes(e)) {
    try {
      const dataUrl = await compressImage(file, 1_500_000);
      return { kind: "ai", dataUrl, preview: dataUrl };
    } catch {
      return { kind: "error", reason: "image" };
    }
  }
  return { kind: "error", reason: "unknown" };
}
