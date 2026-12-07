import { useState } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useTr } from "@/lib/i18n";
import { ZoomIn } from "lucide-react";

/**
 * Calculated thermal picture of one wall section (steady state, EN ISO 6946 surface resistances):
 * 250 mm aerated concrete block with the product on the outside vs the same wall without it.
 * It is an illustration of the temperature drop through the layers, not a photographed thermogram.
 */
const TI = 21, TE = -3, RSI = 0.13, RSE = 0.04;
const BASE = { mm: 250, lambda: 0.12 };

// Thermal palette (blue → cyan → green → yellow → red), °C anchors.
const STOPS: [number, [number, number, number]][] = [[-5, [40, 60, 200]], [2, [40, 190, 230]], [8, [60, 200, 90]], [14, [245, 210, 40]], [21, [225, 45, 35]]];
function color(t: number) {
  const s = STOPS;
  if (t <= s[0]![0]) return `rgb(${s[0]![1].join(",")})`;
  for (let i = 1; i < s.length; i++) {
    const [t1, c1] = s[i]!, [t0, c0] = s[i - 1]!;
    if (t <= t1) { const k = (t - t0) / (t1 - t0); return `rgb(${c0.map((v, j) => Math.round(v + (c1[j]! - v) * k)).join(",")})`; }
  }
  return `rgb(${s[s.length - 1]![1].join(",")})`;
}

type Row = { label: string; layers: { mm: number; lambda: number; name: string }[] };
function profile(row: Row) {
  const total = RSI + row.layers.reduce((r, l) => r + l.mm / 1000 / l.lambda, 0) + RSE;
  const q = (TI - TE) / total;
  let t = TI - q * RSI;
  const pts = [t];
  for (const l of row.layers) { t -= q * (l.mm / 1000 / l.lambda); pts.push(t); }
  return { u: 1 / total, q, pts };
}

function Picture({ rows, large }: { rows: Row[]; large?: boolean }) {
  const W = 480, rowH = 70, gap = 48, top = 34, H = top + rows.length * (rowH + gap);
  const maxMm = Math.max(...rows.map((r) => r.layers.reduce((s, l) => s + l.mm, 0)));
  const x0 = 70, span = W - 2 * x0, scale = span / maxMm;
  return <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={rows.map((r) => r.label).join(" / ")} style={{ fontFamily: "inherit" }}>
    <defs>{rows.map((r, ri) => { const p = profile(r); return r.layers.map((l, li) => <linearGradient key={`${ri}-${li}`} id={`tg${large ? "L" : "S"}${ri}-${li}`} x1="0" x2="1"><stop offset="0" stopColor={color(p.pts[li]!)} /><stop offset="1" stopColor={color(p.pts[li + 1]!)} /></linearGradient>); })}</defs>
    {rows.map((r, ri) => {
      const p = profile(r), y = top + ri * (rowH + gap);
      let x = x0;
      return <g key={ri}>
        <text x={4} y={y - 18} fontSize="12" fill="currentColor" fontWeight={700}>{r.label} · U ≈ {p.u.toFixed(3).replace(".", ",")} W/(m²K)</text>
        <rect x={4} y={y} width={x0 - 8} height={rowH} fill={color(TI)} opacity={0.35} />
        <text x={x0 / 2} y={y + rowH / 2 + 4} fontSize="12" textAnchor="middle" fill="currentColor">+{TI} °C</text>
        {r.layers.map((l, li) => { const w = l.mm * scale; const el = <g key={li}><rect x={x} y={y} width={w} height={rowH} fill={`url(#tg${large ? "L" : "S"}${ri}-${li})`} stroke="rgba(0,0,0,.35)" /><text x={x + w / 2} y={y + rowH + 13} fontSize="10" textAnchor="middle" fill="currentColor">{l.name} {l.mm} mm</text><text x={x + w} y={y - 3} fontSize="10" textAnchor="middle" fill="currentColor">{p.pts[li + 1]!.toFixed(1).replace(".", ",")}°</text></g>; x += w; return el; })}
        <rect x={x + 4} y={y} width={W - x - 8} height={rowH} fill={color(TE)} opacity={0.35} />
        <text x={(x + W) / 2} y={y + rowH / 2 + 4} fontSize="12" textAnchor="middle" fill="currentColor">{TE} °C</text>
        <text x={x0} y={y - 3} fontSize="10" textAnchor="middle" fill="currentColor">{p.pts[0]!.toFixed(1).replace(".", ",")}°</text>
      </g>;
    })}
  </svg>;
}

export function ThermalSection({ name, lambda, mm }: { name: string; lambda: number; mm: number }) {
  const tr = useTr();
  const [open, setOpen] = useState(false);
  const block = tr({ et: "Gaasbetoon", en: "Aerated concrete", ru: "Газобетон", lv: "Gāzbetons" });
  const rows: Row[] = [
    { label: tr({ et: "Ilma soojustuseta", en: "Without insulation", ru: "Без утепления", lv: "Bez siltinājuma" }), layers: [{ ...BASE, name: block }] },
    { label: `+ ${name}`, layers: [{ ...BASE, name: block }, { mm, lambda, name: "EPS" }] },
  ];
  const caption = tr({
    et: `Arvutuslik soojuspilt (statsionaarne, EN ISO 6946): sees +${TI} °C, väljas ${TE} °C, sein ${BASE.mm} mm gaasbetoon, ${name} ${mm} mm, λD ${lambda}.`,
    en: `Calculated thermal picture (steady state, EN ISO 6946): inside +${TI} °C, outside ${TE} °C, ${BASE.mm} mm aerated concrete wall, ${name} ${mm} mm, λD ${lambda}.`,
    ru: `Расчётная тепловая картина (стационарно, EN ISO 6946): внутри +${TI} °C, снаружи ${TE} °C, стена из газобетона ${BASE.mm} мм, ${name} ${mm} мм, λD ${lambda}.`,
    lv: `Aprēķinātais siltuma attēls (stacionārs, EN ISO 6946): iekšā +${TI} °C, ārā ${TE} °C, ${BASE.mm} mm gāzbetona siena, ${name} ${mm} mm, λD ${lambda}.`,
  });
  const title = tr({ et: "Soojuspilt", en: "Thermal picture", ru: "Тепловая картина", lv: "Siltuma attēls" });
  return <figure className="mt-4 max-w-xs">
    <button type="button" onClick={() => setOpen(true)} className="group relative block w-full rounded-sm border border-border bg-card p-2 text-left hover:border-accent" aria-label={tr({ et: "Suurenda soojuspilti", en: "Enlarge thermal picture", ru: "Увеличить тепловую картину", lv: "Palielināt siltuma attēlu" })}>
      <Picture rows={rows} />
      <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-sm bg-background/90 px-1.5 py-0.5 text-xs font-bold"><ZoomIn size={14} aria-hidden />{tr({ et: "Suurenda", en: "Zoom", ru: "Увеличить", lv: "Palielināt" })}</span>
    </button>
    <figcaption className="mt-1 text-xs text-muted-foreground">{title} · {tr({ et: "arvutuslik, mitte foto", en: "calculated, not a photo", ru: "расчёт, не фото", lv: "aprēķins, nevis foto" })}</figcaption>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-4xl">
        <DialogTitle>{title} · {name}</DialogTitle>
        <DialogDescription>{caption}</DialogDescription>
        <div className="rounded-sm border border-border bg-card p-3"><Picture rows={rows} large /></div>
      </DialogContent>
    </Dialog>
  </figure>;
}
