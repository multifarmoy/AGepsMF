import { useState, type ReactNode } from "react";
import { useRemote, type Calculator } from "./calc";
import { MATERIALS } from "./data";
import { selectCls, sizesOf } from "./SimpleEstimate";

/**
 * Layout mock-up (alternative 2): the same server calculation as the house calculator, in grouped,
 * labelled fieldsets with a sticky "Enne vs pärast" result card — for comparing layouts before any switch.
 */
const BASES = [
  { id: "block", label: "Gaasbetoonplokk", mm: 250 },
  { id: "brick", label: "Kivi (tellis, silikaat)", mm: 380 },
];
const EPS = MATERIALS.filter((m) => m.insulation && m.id.startsWith("eps"));
const fmt = (n: number, d = 2) => n.toLocaleString("et-EE", { minimumFractionDigits: d, maximumFractionDigits: d });

function Field({ label, unit, value, onChange, step = 0.1 }: { label: string; unit: string; value: number; onChange: (v: number) => void; step?: number }) {
  return <label className="grid gap-1 text-sm font-semibold">{label}
    <span className="flex items-center rounded-sm border-2 border-border bg-background focus-within:border-accent">
      <input type="number" inputMode="decimal" step={step} min={0} value={value} onChange={(e) => onChange(Number(e.target.value) || 0)} className="h-11 w-full min-w-0 bg-transparent px-3 text-lg font-bold outline-hidden" />
      <span className="shrink-0 px-3 text-sm text-muted-foreground">{unit}</span>
    </span>
  </label>;
}

function Group({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return <fieldset className="rounded-sm border-2 border-border p-4 md:p-5">
    <legend className="px-2 font-display text-lg uppercase"><span className="mr-2 text-accent">{n}</span>{title}</legend>
    <div className="grid gap-4 sm:grid-cols-2">{children}</div>
  </fieldset>;
}

export function LayoutMockup({ calculator }: { calculator: Calculator }) {
  const [len, setLen] = useState(10), [wid, setWid] = useState(8), [h, setH] = useState(5.5), [win, setWin] = useState(12);
  const [base, setBase] = useState("block"), [baseMm, setBaseMm] = useState(250);
  const [eps, setEps] = useState("epsSilver"), [pickedMm, setMm] = useState(150);
  const sizes = sizesOf(eps);
  const mm = sizes.includes(pickedMm) ? pickedMm : sizes[sizes.length - 1] ?? 100;
  const perimeter = 2 * (len + wid), gross = perimeter * h, opening = gross * win / 100;
  const geometry = { grossArea: gross, windowCount: 0, windowW: 0, windowH: 0, balconies: 0, recessDepth: 0, floorHeight: h, perimeter, openingArea: opening };
  const before = useRemote(calculator.layers, { part: "wall" as const, layers: [{ materialId: base, mm: baseMm }], geometry, targetU: 0.2 });
  const after = useRemote(calculator.layers, { part: "wall" as const, layers: [{ materialId: eps, mm }, { materialId: base, mm: baseMm }], geometry, targetU: 0.2 });
  const b = before.data, a = after.data;
  const drop = b && a ? (1 - a.u / b.u) * 100 : null;
  return <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
    <div className="grid min-w-0 gap-5">
      <Group n={1} title="Hoone mõõdud">
        <Field label="Pikkus" unit="m" value={len} onChange={setLen} />
        <Field label="Laius" unit="m" value={wid} onChange={setWid} />
        <Field label="Seina kõrgus" unit="m" value={h} onChange={setH} />
        <Field label="Aknad, % seina brutopinnast" unit="%" value={win} onChange={setWin} step={1} />
      </Group>
      <Group n={2} title="Olemasolev sein">
        <label className="grid gap-1 text-sm font-semibold">Materjal
          <select className={selectCls} value={base} onChange={(e) => { const x = BASES.find((q) => q.id === e.target.value)!; setBase(x.id); setBaseMm(x.mm); }}>{BASES.map((q) => <option key={q.id} value={q.id}>{q.label}</option>)}</select></label>
        <Field label="Paksus" unit="mm" value={baseMm} onChange={setBaseMm} step={10} />
      </Group>
      <Group n={3} title="Soojustus">
        <label className="grid gap-1 text-sm font-semibold">Toode
          <select className={selectCls} value={eps} onChange={(e) => { const id = e.target.value; setEps(id); const s = sizesOf(id); if (!s.includes(mm)) setMm(s[s.length - 1] ?? 100); }}>{EPS.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
        <label className="grid gap-1 text-sm font-semibold">Paksus
          <select className={selectCls} value={mm} onChange={(e) => setMm(Number(e.target.value))}>{sizes.map((s) => <option key={s} value={s}>{s} mm</option>)}</select></label>
        <p className="text-sm text-muted-foreground sm:col-span-2">λD {MATERIALS.find((m) => m.id === eps)?.lambda} W/(m·K) · lõikevaru 5% (kalkulaatori vaikimisi)</p>
      </Group>
    </div>
    <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
      <div className="rounded-sm border-2 border-accent p-5" data-testid="mockup-result">
        <h2 className="font-display text-xl uppercase">Tulemus</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 text-center">
          <div className="rounded-sm bg-muted p-3"><p className="text-xs font-bold uppercase text-muted-foreground">Enne</p><p className="text-2xl font-bold tabular-nums">{b ? fmt(b.u, 3) : "…"}</p><p className="text-xs">W/(m²K)</p></div>
          <div className="rounded-sm bg-band p-3 text-band-foreground"><p className="text-xs font-bold uppercase">Pärast</p><p className="text-2xl font-bold tabular-nums">{a ? fmt(a.u, 3) : "…"}</p><p className="text-xs">W/(m²K)</p></div>
        </div>
        {drop !== null && <p className="mt-3 text-center font-bold">U-arv {fmt(drop, 0)}% väiksem</p>}
        <dl className="mt-4 divide-y divide-border border-y border-border text-sm">
          {[["Seina pind (ilma akendeta)", a ? `${fmt(a.quantities.area, 1)} m²` : "…"], ["Soojustust (sh 5%)", a ? `${fmt(a.quantities.insulationM3, 2)} m³` : "…"], ["Pakke", a ? String(a.quantities.packs) : "…"], ["Plaate", a?.quantities.sheets != null ? String(a.quantities.sheets) : "–"], ["Poolhaagist", a ? fmt(a.quantities.trucks, 2) : "…"]].map(([k, v]) => <div key={k} className="flex justify-between gap-3 py-2"><dt className="text-muted-foreground">{k}</dt><dd className="font-bold tabular-nums">{v}</dd></div>)}
        </dl>
        <p className="mt-3 text-xs text-muted-foreground">Mockup: sama serveriarvutus mis /kalkulaator/hoone, ainult paigutus on teine.</p>
      </div>
    </aside>
  </div>;
}
