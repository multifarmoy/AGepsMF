import { useState } from "react";
import { T, fmt } from "@/components/warmotech/shared";
import type { Tri } from "@/lib/i18n";
import { ROLE } from "@/lib/warmotech/labels";
import type { BarPattern, PieceRow } from "@/lib/warmotech/types";

type TrFn = (s: Tri) => string;

/** Bar-by-bar cutting list: identical bars grouped, each drawn to scale against the longest length (`stock`). */
export function CuttingPlan({ patterns, stock, tr }: { patterns: BarPattern[]; stock: number; tr: TrFn }) {
  const [all, setAll] = useState(false);
  const shown = all ? patterns : patterns.slice(0, 30);
  return (
    <div className="space-y-3">
      {shown.map((p, i) => (
        <div key={i} className="break-inside-avoid">
          <div className="flex items-baseline justify-between text-sm">
            <b>{tr(T("Profiil", "Bar", "Профиль"))} {i + 1} · {fmt(p.stock)} mm · × {p.count}</b>
            <span className="text-muted-foreground">{p.restKind === "offcut" ? `${tr(T("jääk", "offcut", "остаток"))} ${fmt(p.rest)} mm` : p.restKind === "scrap" ? `${tr(T("kadu", "scrap", "отход"))} ${fmt(p.rest)} mm` : ""}</span>
          </div>
          <div style={{ width: `${(100 * p.stock) / stock}%` }} className="wt-bar mt-1 flex h-10 overflow-hidden rounded-sm border-2 border-foreground/70 text-[11px] leading-tight">
            {p.cuts.map((c, j) => (
              <div key={j} title={`${c.label} ${tr(ROLE[c.role])} ${c.length} mm`} style={{ width: `${(100 * c.length) / p.stock}%` }}
                className={`flex min-w-0 flex-col justify-center overflow-hidden border-r-2 border-background px-1 ${c.role === "support" ? "bg-foreground text-background" : `${j % 2 ? "bg-accent/70" : "bg-accent"} text-accent-foreground`}`}>
                <span className="truncate font-bold">{c.label}{c.joined ? " ⟷" : ""}</span>
                <span className="truncate">{c.length}</span>
              </div>
            ))}
            {p.rest > 0 && <div style={{ width: `${(100 * p.rest) / p.stock}%` }} className={p.restKind === "offcut" ? "bg-muted" : "bg-foreground/20"} />}
          </div>
        </div>
      ))}
      {patterns.length > shown.length && (
        <button type="button" onClick={() => setAll(true)} className="wt-noprint font-bold uppercase underline">{tr(T(`Näita kõiki (${patterns.length})`, `Show all (${patterns.length})`, `Показать все (${patterns.length})`))}</button>
      )}
      <p className="text-xs text-muted-foreground">⟷ {tr(T("osa jätkuga detailist (iga osa ≥ 300 mm)", "part of a joined piece (every part ≥ 300 mm)", "часть детали со стыком (каждая часть ≥ 300 мм)"))} · <span className="inline-block h-2.5 w-4 rounded-sm bg-foreground align-middle" /> {tr(T("tugiklots", "support", "опора"))}</p>
    </div>
  );
}

export function PieceTable({ pieces, tr }: { pieces: PieceRow[]; tr: TrFn }) {
  const rows = [...pieces].sort((a, b) => a.label.localeCompare(b.label, "et", { numeric: true }) || b.length - a.length);
  return (
    <table className="w-full text-sm">
      <thead><tr className="border-b-2 border-border text-left text-xs uppercase tracking-widest text-muted-foreground">
        <th className="py-2 pr-2">{tr(T("Aken", "Window", "Окно"))}</th><th className="px-2">{tr(T("Detail", "Piece", "Деталь"))}</th><th className="px-2 text-right">{tr(T("Pikkus, mm", "Length, mm", "Длина, мм"))}</th><th className="pl-2 text-right">{tr(T("Tk", "Qty", "Шт"))}</th>
      </tr></thead>
      <tbody>{rows.map((p, i) => (
        <tr key={i} className="border-b border-border"><td className="py-1 pr-2 font-semibold">{p.label}</td><td className="px-2">{tr(ROLE[p.role])}</td><td className="px-2 text-right">{fmt(p.length)}</td><td className="pl-2 text-right">{p.qty}</td></tr>
      ))}</tbody>
    </table>
  );
}
