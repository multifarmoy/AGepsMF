import type { Tri } from "@/lib/i18n";
import { ROLE } from "@/lib/warmotech/labels";
import type { BarPattern, WarmotechResult } from "@/lib/warmotech/types";

const T = (et: string, en: string, ru: string): Tri => ({ et, en, ru });
type TrFn = (s: Tri) => string;

export type CuttingExportOptions = {
  result: WarmotechResult;
  settings: string;
  kerf: number;
  project: { name: string; site: string; client: string; date: string };
  tr: TrFn;
};

export const CUTTING_PAGE_WIDTH = 1600;
export const CUTTING_PAGE_HEIGHT = 1131;
export const CUTTING_PATTERNS_PER_PAGE = 8;

const esc = (value: string | number) => String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);
const clip = (value: string, max: number) => value.length > max ? `${value.slice(0, max - 1)}…` : value;
const text = (x: number, y: number, value: string | number, size = 20, weight = 400, anchor = "start", fill = "#172119") =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="${fill}">${esc(value)}</text>`;

function header(o: CuttingExportOptions) {
  const { tr, result } = o;
  const project = [o.project.name, o.project.site, o.project.client, o.project.date].filter(Boolean).join(" · ");
  const purchase = result.purchase.map((p) => `${p.count} × ${p.length} mm`).join(" + ");
  const summary = `${tr(T("Profiile", "Bars", "Профилей"))}: ${result.bars} · ${tr(T("Osta", "Purchase", "Купить"))}: ${purchase} · ${tr(T("Jääk", "Waste", "Отходы"))}: ${result.wastePct.toFixed(1)} %`;
  return {
    project,
    lines: [
      `<rect width="100%" height="100%" fill="#ffffff"/>`,
      `<rect x="0" y="0" width="1600" height="14" fill="#164d2c"/>`,
      text(64, 66, "ESTPLAST  /  WARMOTECH", 22, 800, "start", "#164d2c"),
      text(64, 116, tr(T("LÕIKEPLAAN", "CUTTING PLAN", "ПЛАН РАСКРОЯ")), 42, 900),
      text(64, 154, clip(project || "—", 145), 21, 600),
      text(64, 187, clip(`${o.settings} · ${tr(T("saetee", "kerf", "пропил"))} ${o.kerf} mm`, 165), 19),
      text(64, 222, clip(summary, 165), 20, 700),
      `<line x1="64" y1="246" x2="1536" y2="246" stroke="#b8c2ba" stroke-width="2"/>`,
    ],
  };
}

function patternSvg(p: BarPattern, index: number, y: number, o: CuttingExportOptions) {
  const { tr, result } = o;
  const x = 64;
  const maxWidth = 1472;
  const width = maxWidth * p.stock / result.stockMm;
  const barY = y + 34;
  const restLabel = p.restKind === "offcut" ? tr(T("jääk", "offcut", "остаток")) : p.restKind === "scrap" ? tr(T("kadu", "scrap", "отход")) : "";
  const out = [
    text(x, y + 18, `${tr(T("Profiil", "Bar", "Профиль"))} ${index + 1} · ${p.stock} mm · × ${p.count}`, 21, 800),
    text(1536, y + 18, p.rest > 0 ? `${restLabel} ${p.rest} mm` : "", 18, 500, "end", "#536159"),
    `<rect x="${x}" y="${barY}" width="${width}" height="42" fill="#ffffff" stroke="#172119" stroke-width="2"/>`,
  ];
  let cursor = x;
  p.cuts.forEach((c, j) => {
    const w = width * c.length / p.stock;
    const support = c.role === "support";
    const fill = support ? "#172119" : j % 2 ? "#a9c99d" : "#c4ddb9";
    const foreground = support ? "#ffffff" : "#172119";
    const description = `${c.label} · ${tr(ROLE[c.role])} · ${c.length} mm${c.joined ? ` · ${tr(T("jätk", "joint", "стык"))}` : ""}`;
    out.push(`<g><title>${esc(description)}</title><rect x="${cursor}" y="${barY}" width="${w}" height="42" fill="${fill}" stroke="#172119" stroke-width="1.5"/>`);
    if (w > 72) out.push(text(cursor + w / 2, barY + 18, clip(`${c.label}${c.joined ? " ⟷" : ""}`, Math.max(2, Math.floor(w / 12))), 15, 800, "middle", foreground));
    if (w > 72) out.push(text(cursor + w / 2, barY + 35, `${c.length} mm`, 14, 500, "middle", foreground));
    out.push("</g>");
    cursor += w;
    if (o.kerf > 0) {
      const kerfWidth = width * o.kerf / p.stock;
      out.push(`<rect x="${cursor}" y="${barY}" width="${kerfWidth}" height="42" fill="#ffffff"/><line x1="${cursor + kerfWidth / 2}" y1="${barY}" x2="${cursor + kerfWidth / 2}" y2="${barY + 42}" stroke="#b24b3e" stroke-width="1"/>`);
      cursor += kerfWidth;
    }
  });
  if (p.rest > 0) {
    const restWidth = Math.max(0, x + width - cursor);
    out.push(`<rect x="${cursor}" y="${barY}" width="${restWidth}" height="42" fill="${p.restKind === "offcut" ? "#e3e8e3" : "#d1d1cd"}" stroke="#172119" stroke-width="1"/>`);
    if (restWidth > 105) out.push(text(cursor + restWidth / 2, barY + 27, `${p.rest} mm`, 14, 600, "middle", "#536159"));
  }
  return out.join("");
}

function svgDocument(o: CuttingExportOptions, patterns: BarPattern[], start: number, height: number, footer: string) {
  const h = header(o);
  const rows = patterns.map((p, i) => patternSvg(p, start + i, 278 + i * 100, o)).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="${height}" viewBox="0 0 1600 ${height}" role="img" aria-label="${esc(h.project)}"><g font-family="Arial, sans-serif">${h.lines.join("")}${rows}${text(64, height - 24, footer, 16, 500, "start", "#536159")}${text(1536, height - 24, "estplast.ee", 16, 700, "end", "#164d2c")}</g></svg>`;
}

/** One long vector drawing with every grouped bar, including bars hidden behind “show all” on screen. */
export function cuttingPlanSvg(o: CuttingExportOptions) {
  const count = o.result.patterns.length;
  const height = Math.max(CUTTING_PAGE_HEIGHT, 328 + count * 100);
  return svgDocument(o, o.result.patterns, 0, height, `${count} ${o.tr(T("lõikemustrit", "cutting patterns", "схем раскроя"))}`);
}

/** A4-landscape-ratio pages for PDF; every page repeats the project and system settings. */
export function cuttingPlanPageSvgs(o: CuttingExportOptions) {
  const patterns = o.result.patterns;
  const pages: string[] = [];
  const pageCount = Math.max(1, Math.ceil(patterns.length / CUTTING_PATTERNS_PER_PAGE));
  for (let page = 0; page < pageCount; page++) {
    const start = page * CUTTING_PATTERNS_PER_PAGE;
    const chunk = patterns.slice(start, start + CUTTING_PATTERNS_PER_PAGE);
    pages.push(svgDocument(o, chunk, start, CUTTING_PAGE_HEIGHT, `${o.tr(T("Leht", "Page", "Страница"))} ${page + 1} / ${pageCount}`));
  }
  return pages;
}

/** Plain workshop list: one row per cut, with joined segments and rest types written out. */
export function cuttingPlanText(o: CuttingExportOptions) {
  const { tr, result } = o;
  const lines = [
    `ESTPLAST — WARMOTECH ${tr(T("LÕIKEPLAAN", "CUTTING PLAN", "ПЛАН РАСКРОЯ"))}`,
    [o.project.name, o.project.site, o.project.client, o.project.date].filter(Boolean).join(" · "),
    `${o.settings} · ${tr(T("saetee", "kerf", "пропил"))} ${o.kerf} mm`,
    `${tr(T("Profiile", "Bars", "Профилей"))}: ${result.bars} · ${tr(T("Osta", "Purchase", "Купить"))}: ${result.purchase.map((p) => `${p.count} × ${p.length} mm`).join(" + ")} · ${tr(T("Jääk", "Waste", "Отходы"))}: ${result.wastePct.toFixed(1)} %`,
    "",
  ];
  result.patterns.forEach((p, i) => {
    const rest = p.restKind === "offcut" ? tr(T("jääk", "offcut", "остаток")) : p.restKind === "scrap" ? tr(T("kadu", "scrap", "отход")) : tr(T("jääki pole", "no rest", "без остатка"));
    lines.push(`${tr(T("Profiil", "Bar", "Профиль"))} ${i + 1} | ${p.stock} mm | ${p.count} ${tr(T("tk", "pcs", "шт"))} | ${rest}${p.rest ? ` ${p.rest} mm` : ""}`);
    p.cuts.forEach((c, j) => lines.push(`  ${j + 1}. ${c.label} | ${tr(ROLE[c.role])} | ${c.length} mm${c.joined ? ` | ${tr(T("jätketava detaili osa", "part of a joined piece", "часть составной детали"))}` : ""}`));
    lines.push("");
  });
  lines.push(`⟷ ${tr(T("jätketava detaili iga osa on vähemalt 300 mm", "every part of a joined piece is at least 300 mm", "каждая часть составной детали не короче 300 мм"))}`);
  return `\ufeff${lines.join("\r\n")}`;
}
