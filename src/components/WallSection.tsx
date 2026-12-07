// A/B wall cross-section: temperature-coloured layers, dotted insulation, labelled temperature line and A-vs-B figures.
import { useState } from "react";
import { useT, useTr } from "@/lib/i18n";
import { productCatalogue } from "@/content/product-specs";
import { BASE_WALLS, tempColor, type BaseWallId } from "@/lib/thermal/display";
import { useWallSection } from "@/lib/thermal/use-thermal";
import type { WallInput, WallResult } from "@/lib/thermal/types";

const byId = (id: string) => productCatalogue.find((p) => p.slug === id);
const nearest = (a: number[], t: number) => a.reduce((p, v) => (Math.abs(v - t) < Math.abs(p - t) ? v : p));
const MAX_BASE = Math.max(...BASE_WALLS.map((b) => b.mm));
const MAX_INS = Math.min(300, Math.max(...productCatalogue.flatMap((p) => p.thicknesses)));

type Result = WallResult;
const PENDING: Result = { U: NaN, Tsi: NaN, T1: NaN, Tse: NaN, q: NaN, base: 0, ins: 0 };

/** Server request for the drawing; the route loader builds the same request for its first paint. */
export function wallInput(inside: number, outside: number, baseId: BaseWallId, panels: { id: string; mm: number }[]): WallInput {
  return { inside, outside, baseId, panels: panels.map((p) => ({ slug: p.id || null, mm: p.mm })) };
}

export function WallSection({ ti, te, initial = ["", "eps-60-silver-fassaad"], seed }: { ti: number; te: number; initial?: [string, string]; seed?: { input: WallInput; result: WallResult[] } | null }) {
  const tr = useTr();
  const { dictLang } = useT();
  const loc = dictLang === "ru" ? "ru-RU" : dictLang === "en" ? "en-GB" : "et-EE";
  const f = (v: number, d = 1) => (Number.isFinite(v) ? v.toLocaleString(loc, { minimumFractionDigits: d, maximumFractionDigits: d }) : "…");
  const [base, setBase] = useState<BaseWallId>("sil250");
  const [panels, setPanels] = useState(initial.map((id) => ({ id, mm: id && byId(id) ? nearest(byId(id)!.thicknesses, 100) : 100 })));
  const b = BASE_WALLS.find((x) => x.id === base)!;

  const { data } = useWallSection(wallInput(ti, te, base, panels), seed);
  // Until the server answers, a panel keeps its shape (layer widths) and shows "…" for figures.
  const results: Result[] = panels.map((pn, i) => {
    const r = data?.[i];
    return r && r.base === b.mm && r.ins === (pn.id ? pn.mm : 0) ? r : { ...PENDING, base: b.mm, ins: pn.id ? pn.mm : 0 };
  });

  const metrics = [
    { k: "U" as const, label: tr({ et: "U-väärtus", en: "U-value", ru: "U-значение" }), unit: "W/m²K", d: 3, higherBetter: false },
    { k: "Tsi" as const, label: tr({ et: "Siseseina pind Tsi", en: "Inner surface Tsi", ru: "Внутр. поверхность Tsi" }), unit: "°C", d: 1, higherBetter: true },
    { k: "q" as const, label: tr({ et: "Soojusvoog", en: "Heat flow", ru: "Тепловой поток" }), unit: "W/m²", d: 1, higherBetter: false },
  ];
  const labels = {
    inside: tr({ et: "Sees", en: "Inside", ru: "Внутри" }), outside: tr({ et: "Väljas", en: "Outside", ru: "Снаружи" }),
    iface: tr({ et: "T liides", en: "T interface", ru: "T стык" }),
    base: tr(base === "tim150" ? { et: "karkass", en: "frame", ru: "каркас" } : base === "aer240" ? { et: "gaasbetoon", en: "aerated", ru: "газобетон" } : { et: "kivi", en: "masonry", ru: "кладка" }),
  };

  return (
    <section className="space-y-4">
      <h2 className="font-display text-3xl uppercase">{tr({ et: "Seina läbilõige A / B", en: "Wall section A / B", ru: "Разрез стены A / B" })}</h2>
      <label className="flex max-w-sm flex-col gap-1 text-sm font-semibold">{tr({ et: "Olemasolev sein", en: "Existing wall", ru: "Существующая стена" })}
        <select value={base} onChange={(e) => setBase(e.target.value as BaseWallId)} className="h-11 rounded-sm border-2 border-border bg-background px-3 text-foreground">
          {BASE_WALLS.map((w) => <option key={w.id} value={w.id}>{tr(w.label)} (λ {w.lambda} W/mK)</option>)}
        </select></label>
      <div className="grid gap-4 md:grid-cols-2">
        {panels.map((pn, i) => {
          const p = pn.id ? byId(pn.id) : undefined;
          const R = results[i], O = results[1 - i];
          const set = (v: Partial<typeof pn>) => setPanels((ps) => ps.map((x, j) => (j === i ? { ...x, ...v } : x)));
          return (
            <div key={i} className="rounded-sm border-2 border-border border-t-4 border-t-accent bg-card p-4 text-card-foreground">
              <div className="mb-3 flex flex-wrap items-end gap-3">
                <span className="font-display text-2xl">{i ? "B" : "A"}</span>
                <label className="flex min-w-40 flex-1 flex-col gap-1 text-xs font-semibold text-muted-foreground">{tr({ et: "Soojustus", en: "Insulation", ru: "Утеплитель" })}
                  <select value={pn.id} onChange={(e) => set({ id: e.target.value, mm: e.target.value ? nearest(byId(e.target.value)!.thicknesses, pn.mm) : pn.mm })} className="h-10 rounded-sm border border-border bg-background px-2 text-sm text-foreground">
                    <option value="">{tr({ et: "Ilma soojustuseta", en: "No insulation", ru: "Без утеплителя" })}</option>
                    {productCatalogue.map((q) => <option key={q.slug} value={q.slug}>{q.name}</option>)}
                  </select></label>
                <label className="flex flex-col gap-1 text-xs font-semibold text-muted-foreground">{tr({ et: "Paksus", en: "Thickness", ru: "Толщина" })}
                  <select disabled={!p} value={pn.mm} onChange={(e) => set({ mm: +e.target.value })} className="h-10 rounded-sm border border-border bg-background px-2 text-sm text-foreground disabled:opacity-50">
                    {p ? p.thicknesses.map((v) => <option key={v} value={v}>{v} mm</option>) : <option>—</option>}
                  </select></label>
              </div>
              <WallSvg id={i} R={R} ti={ti} te={te} labels={labels} f={f} />
              <div className="mt-3 grid grid-cols-1 gap-2 min-[380px]:grid-cols-3">
                {metrics.map((m) => {
                  const d = R[m.k] - O[m.k]; const known = Number.isFinite(d); const same = known && Math.abs(d) < 10 ** -m.d;
                  const better = !same && (m.higherBetter ? d > 0 : d < 0);
                  return (
                    <div key={m.k} className="min-w-0 rounded-sm bg-muted p-2 break-words">
                      <div className="text-xs text-muted-foreground">{m.label}, {m.unit}</div>
                      <div className="text-xl font-bold tabular-nums">{f(R[m.k], m.d)}</div>
                      <div className={`text-xs font-semibold tabular-nums ${same ? "text-muted-foreground" : better ? "text-accent" : "text-worse"}`}>
                        {!known ? "…" : same ? "=" : `${d > 0 ? "+" : "−"}${f(Math.abs(d), m.d)}`} vs {i ? "A" : "B"}
                      </div>
                    </div>);
                })}
              </div>
            </div>);
        })}
      </div>
      <p className="text-sm text-muted-foreground">{tr({ et: "Püsiolukord, EN ISO 6946: Rsi 0,13, Rse 0,04 m²K/W; soojustus väljaspool aluskivi; krohv, vuugid, külmasillad ja niiskus arvestamata.", en: "Steady state, EN ISO 6946: Rsi 0.13, Rse 0.04 m²K/W; insulation outside the masonry; render, joints, thermal bridges and moisture not included.", ru: "Стационарный режим, EN ISO 6946: Rsi 0,13, Rse 0,04 м²K/Вт; утеплитель снаружи кладки; штукатурка, швы, мостики холода и влага не учтены." })}</p>
    </section>
  );
}

function WallSvg({ id, R, ti, te, labels, f }: { id: number; R: Result; ti: number; te: number; labels: Record<"inside" | "outside" | "iface" | "base", string>; f: (v: number, d?: number) => string }) {
  const H = 260, air = 60, sc = 0.6, top = 30, bot = H - 30;
  const xb = air, xi = xb + R.base * sc, xo = xi + R.ins * sc, xe = xo + air;
  const vw = Math.max(xe, air * 2 + (MAX_BASE + MAX_INS) * sc);
  const Tmin = Math.min(te, ti) - 2, Tmax = Math.max(te, ti) + 2;
  const y = (T: number) => bot - ((T - Tmin) / (Tmax - Tmin || 1)) * (bot - top);
  const ready = Number.isFinite(R.Tsi);
  const T = (x: number) => !ready ? (ti + te) / 2 : (x <= xi ? R.Tsi + ((R.T1 - R.Tsi) * (x - xb)) / (xi - xb) : R.T1 + ((R.Tse - R.T1) * (x - xi)) / (xo - xi || 1));
  const strips: number[] = []; for (let x = xb; x < xo; x += 3) strips.push(x);
  const pts: [number, number][] = [[0, ti], [xb, ti], [xb, R.Tsi], [xi, R.T1], [xo, R.Tse], [xo, te], [xe, te]];
  const Lab = ({ x, t, txt, end }: { x: number; t: number; txt: string; end?: boolean }) => (
    <g><circle cx={x} cy={y(t)} r={3.5} className="fill-foreground" />
      <text x={x + (end ? -6 : 6)} y={y(t) - 7} fontSize={12} fontWeight={700} textAnchor={end ? "end" : "start"} className="fill-foreground" style={{ stroke: "var(--card)", strokeWidth: 3, paintOrder: "stroke" }}>{txt} {f(t, 1)}°</text></g>
  );
  const pid = `wall-dots-${id}`;
  return (
    <svg viewBox={`0 0 ${vw} ${H}`} className="block h-auto w-full" role="img" aria-label={`${labels.inside} ${ti}°, Tsi ${f(R.Tsi)}°, Tse ${f(R.Tse)}°, ${labels.outside} ${te}°`}>
      <defs><pattern id={pid} width={8} height={8} patternUnits="userSpaceOnUse"><circle cx={4} cy={4} r={1.2} style={{ fill: "var(--card)" }} opacity={0.6} /></pattern></defs>
      <rect x={0} y={top} width={air} height={bot - top} style={{ fill: tempColor(ti, ti, te) }} opacity={0.25} />
      <rect x={xo} y={top} width={air} height={bot - top} style={{ fill: tempColor(te, ti, te) }} opacity={0.25} />
      {strips.map((x) => <rect key={x} x={x} y={top} width={3.2} height={bot - top} style={{ fill: tempColor(T(Math.min(x + 1.5, xo)), ti, te) }} />)}
      <rect x={xb} y={top} width={xi - xb} height={bot - top} fill="none" className="stroke-muted-foreground" strokeOpacity={0.6} />
      {R.ins > 0 && <rect x={xi} y={top} width={xo - xi} height={bot - top} fill={`url(#${pid})`} className="stroke-accent" strokeWidth={2} />}
      {ready && <>
      <polyline points={pts.map(([x, t]) => `${x},${y(t).toFixed(1)}`).join(" ")} fill="none" className="stroke-foreground" strokeWidth={2.5} />
      <Lab x={xb} t={R.Tsi} txt="Tsi" />
      {R.ins > 0 && <Lab x={xi} t={R.T1} txt={labels.iface} />}
      <Lab x={xo} t={R.Tse} txt="Tse" end />
      </>}
      <text x={4} y={top - 10} fontSize={11} className="fill-muted-foreground">{labels.inside} {f(ti, 0)}°</text>
      <text x={xe - 4} y={top - 10} fontSize={11} textAnchor="end" className="fill-muted-foreground">{labels.outside} {f(te, 0)}°</text>
      <text x={(xb + xi) / 2} y={bot + 18} fontSize={11} textAnchor="middle" className="fill-muted-foreground">{R.base} mm {labels.base}</text>
      {R.ins > 0 && <text x={(xi + xo) / 2} y={bot + 18} fontSize={11} fontWeight={700} textAnchor="middle" className="fill-accent">{R.ins} mm EPS</text>}
    </svg>
  );
}
