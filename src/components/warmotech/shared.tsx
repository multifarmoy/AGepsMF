import type { Tri } from "@/lib/i18n";
import { ITEM, NOTE, UNIT, WALLS } from "@/lib/warmotech/labels";
import { useState } from "react";
import { CUSTOM_STOCK_MAX, CUSTOM_STOCK_MIN, DEFAULT_SAW_KERF_MM, MAX_STOCK_LENGTHS, MFRAME_U, MIN_JOINT_PART_MM, PRO_SUPPORT_MAX_MM, PRO_SUPPORT_MM, PRO_SUPPORTS_PER_OPENING, PRO_U, STOCK_OPTIONS, type BomLine, type CornerStrategy, type CutSummary, type MFrameWidth, type Opening, type PurchaseOption, type ProEdges, type ProHeight, type ProKind, type System, type WallType, type WarmotechInput, type WarmotechResult } from "@/lib/warmotech/types";

export const T = (et: string, en: string, ru: string): Tri => ({ et, en, ru });
export const field = "w-full rounded-sm border border-border bg-background px-2 py-2 text-foreground";
export const fmt = (n: number, d = 0) => n.toLocaleString("et-EE", { minimumFractionDigits: d, maximumFractionDigits: d });
export const num = (v: string) => Math.max(0, Math.round(Number(v.replace(",", ".")) || 0));
type TrFn = (s: Tri) => string;

/**
 * `lengths` = profile lengths the buyer will take, kept per system (they sell different lengths).
 * `joins` = allow joined pieces when they buy less; `corner` = M FRAME corner layout; `supports` = PRO supports (null = as the wall requires).
 */
export type Settings = { system: System; kind: ProKind; height: ProHeight; wall: WallType; width: MFrameWidth; gap: number; kerf: number; lengths: Record<System, number[]>; joins: boolean; corner: "auto" | CornerStrategy; supports: boolean | null; edges: ProEdges; supportMm: number };
export const DEFAULT_SETTINGS: Settings = { system: "pro", kind: "pro_plus", height: 80, wall: "concrete", width: 150, gap: 15, kerf: DEFAULT_SAW_KERF_MM, lengths: { pro: [...STOCK_OPTIONS.pro], mframe: [...STOCK_OPTIONS.mframe] }, joins: true, corner: "auto", supports: null, edges: "frame", supportMm: PRO_SUPPORT_MM };

const okLength = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n) && n >= CUSTOM_STOCK_MIN && n <= CUSTOM_STOCK_MAX;
/** Chosen lengths for the current system; anything odd in an old saved project falls back to every length sold. */
export function lengthsFor(s: Settings): number[] {
  const raw = s.lengths?.[s.system];
  const list = Array.isArray(raw) ? [...new Set(raw.filter(okLength))].slice(0, MAX_STOCK_LENGTHS) : [];
  return list.length ? list.sort((a, b) => b - a) : [...STOCK_OPTIONS[s.system]].sort((a, b) => b - a);
}
/** What the server calculation receives. */
export const toInput = (s: Settings, openings: Opening[]): WarmotechInput => ({
  system: s.system, kind: s.kind, height: s.height, wall: s.wall, width: s.width, gap: s.gap, kerf: s.kerf, lengths: lengthsFor(s), openings,
  joins: s.joins !== false, corner: s.corner === "horizontal_sill" || s.corner === "vertical_jamb" ? s.corner : "auto",
  ...(typeof s.supports === "boolean" ? { supports: s.supports } : {}),
  ...(s.system === "pro" ? { edges: s.edges === "bottom" ? "bottom" as const : "frame" as const, supportMm: Number.isFinite(s.supportMm) ? Math.min(PRO_SUPPORT_MAX_MM, Math.max(PRO_SUPPORT_MM, Math.round(s.supportMm))) : PRO_SUPPORT_MM } : {}),
});

export function SystemToggle({ value, onChange, tr }: { value: System; onChange: (s: System) => void; tr: TrFn }) {
  const btn = (s: System, label: string, sub: Tri) => (
    <button type="button" onClick={() => onChange(s)} aria-pressed={value === s}
      className={`flex-1 rounded-sm border-2 px-4 py-3 text-left transition-colors ${value === s ? "border-accent bg-accent text-accent-foreground" : "border-border hover:border-accent"}`}>
      <span className="block font-display text-xl uppercase leading-tight">{label}</span>
      <span className="block text-sm opacity-80">{tr(sub)}</span>
    </button>
  );
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      {btn("pro", "PRO / PRO+", T("Ilma konsoolideta: liim + kruvid", "No brackets: adhesive + screws", "Без консолей: клей + шурупы"))}
      {btn("mframe", "M FRAME", T("Konsoolid, nurgaühendused, liim, kruvid", "Brackets, corner connectors, adhesive, screws", "Консоли, угловые соединения, клей, шурупы"))}
    </div>
  );
}

/** Tick the lengths you can buy; the project page can add a special-order length. */
export function LengthPicker({ s, set, tr, allowCustom = false }: { s: Settings; set: (p: Partial<Settings>) => void; tr: TrFn; allowCustom?: boolean }) {
  const chosen = lengthsFor(s);
  const sold = STOCK_OPTIONS[s.system];
  const shown = [...new Set([...sold, ...chosen])].sort((a, b) => b - a);
  const [custom, setCustom] = useState("");
  const put = (list: number[]) => set({ lengths: { ...s.lengths, [s.system]: list } });
  const toggle = (l: number) => {
    if (chosen.includes(l)) { if (chosen.length > 1) put(chosen.filter((x) => x !== l)); }
    else if (chosen.length < MAX_STOCK_LENGTHS) put([...chosen, l]);
  };
  const n = num(custom);
  const canAdd = n >= CUSTOM_STOCK_MIN && n <= CUSTOM_STOCK_MAX && !chosen.includes(n) && chosen.length < MAX_STOCK_LENGTHS;
  return (
    <fieldset className="mt-4">
      <legend className="text-sm font-semibold">{tr(T("Profiili pikkused, mida ostad", "Profile lengths you buy", "Длины профиля для покупки"))}</legend>
      <div className="mt-1 flex flex-wrap items-center gap-2">
        {shown.map((l) => {
          const on = chosen.includes(l);
          const special = !sold.includes(l);
          return (
            <button key={l} type="button" onClick={() => toggle(l)} aria-pressed={on}
              className={`rounded-sm border-2 px-3 py-1.5 text-sm font-bold transition-colors ${on ? "border-accent bg-accent text-accent-foreground" : "border-border text-muted-foreground hover:border-accent"}`}>
              {on ? "✓ " : ""}{l} mm{special ? ` · ${tr(T("eritellimus", "special order", "под заказ"))}` : ""}
            </button>
          );
        })}
        {allowCustom && (
          <span className="flex items-center gap-1">
            <input type="number" inputMode="numeric" min={CUSTOM_STOCK_MIN} max={CUSTOM_STOCK_MAX} value={custom} placeholder={tr(T("muu, mm", "other, mm", "другая, мм"))}
              aria-label={tr(T("Muu profiili pikkus, mm", "Other profile length, mm", "Другая длина профиля, мм"))}
              onChange={(e) => setCustom(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && canAdd) { e.preventDefault(); put([...chosen, n]); setCustom(""); } }}
              className={`${field} w-28 py-1.5`} />
            <button type="button" disabled={!canAdd} onClick={() => { put([...chosen, n]); setCustom(""); }} className="rounded-sm border-2 border-border px-3 py-1.5 text-sm font-bold hover:border-accent disabled:opacity-40">+</button>
          </span>
        )}
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        {chosen.length > 1
          ? tr(T("Optimaator valib pikkuste segu, mille puhul jääb kõige vähem jääki.", "The optimator picks the mix of lengths with the least offcut.", "Оптиматор подберёт сочетание длин с наименьшим остатком."))
          : tr(T("Kõik detailid lõigatakse sellest pikkusest.", "All pieces are cut from this length.", "Все детали режутся из этой длины."))}
        {" "}{s.system === "pro"
          ? tr(T("Warmotech müüb PRO/PRO+ profiile pikkustes 1215, 2370 ja 2750 mm.", "Warmotech sells PRO/PRO+ profiles in 1215, 2370 and 2750 mm.", "Warmotech продаёт профили PRO/PRO+ длиной 1215, 2370 и 2750 мм."))
          : tr(T("M FRAME profiili standardpikkus on 2750 mm.", "The standard M FRAME profile length is 2750 mm.", "Стандартная длина профиля M FRAME — 2750 мм."))}
        {allowCustom ? " " + tr(T("Muu pikkuse saadavust kinnitab müüja.", "Sales confirms whether another length is available.", "Наличие другой длины подтвердит продавец.")) : ""}
      </p>
    </fieldset>
  );
}

export type Preset = "mix" | "single" | "custom";
const sameSet = (a: number[], b: number[]) => a.length === b.length && [...a].sort().every((x, i) => x === [...b].sort()[i]);
/** Which order preset the chosen lengths match: every length sold (lowest waste), only the longest, or a hand-picked set. */
export function presetOf(s: Settings): Preset {
  const sold = STOCK_OPTIONS[s.system];
  const chosen = lengthsFor(s);
  if (sold.length < 2) return "custom";
  if (sameSet(chosen, sold)) return "mix";
  if (sameSet(chosen, [Math.max(...sold)])) return "single";
  return "custom";
}
export const presetLengths = (system: System, p: Exclude<Preset, "custom">) =>
  p === "mix" ? [...STOCK_OPTIONS[system]] : [Math.max(...STOCK_OPTIONS[system])];

/** Quick order presets; the hand-picked length chips open only on request. */
export function OrderPresets({ s, set, tr, allowCustom = false }: { s: Settings; set: (p: Partial<Settings>) => void; tr: TrFn; allowCustom?: boolean }) {
  const preset = presetOf(s);
  const [open, setOpen] = useState(preset === "custom");
  if (STOCK_OPTIONS[s.system].length < 2) return <LengthPicker s={s} set={set} tr={tr} allowCustom={allowCustom} />;
  const longest = Math.max(...STOCK_OPTIONS[s.system]);
  const choose = (p: Exclude<Preset, "custom">) => { set({ lengths: { ...s.lengths, [s.system]: presetLengths(s.system, p) } }); setOpen(false); };
  const card = (p: Exclude<Preset, "custom">, title: Tri, badge: Tri, sub: Tri) => {
    const on = preset === p;
    return (
      <button type="button" onClick={() => choose(p)} aria-pressed={on}
        className={`flex-1 rounded-sm border-2 px-4 py-3 text-left transition-colors ${on ? "border-accent bg-accent text-accent-foreground" : "border-border hover:border-accent"}`}>
        <span className="flex flex-wrap items-baseline gap-x-2"><span className="font-bold">{on ? "✓ " : ""}{tr(title)}</span><span className="text-xs font-bold uppercase tracking-widest opacity-80">{tr(badge)}</span></span>
        <span className="mt-0.5 block text-sm opacity-80">{tr(sub)}</span>
      </button>
    );
  };
  return (
    <fieldset className="mt-4">
      <legend className="text-sm font-semibold">{tr(T("Kuidas profiile tellida", "How to order the profiles", "Как заказать профили"))}</legend>
      <div className="mt-1 flex flex-col gap-2 sm:flex-row">
        {card("mix", T("Vähim jääk", "Lowest waste", "Минимум отходов"), T("Soovitus", "Recommended", "Рекомендуем"),
          T(`Optimaator segab pikkusi ${STOCK_OPTIONS[s.system].join(", ")} mm, et jääki oleks kõige vähem.`, `The optimator mixes ${STOCK_OPTIONS[s.system].join(", ")} mm bars to keep offcut scrap lowest.`, `Оптиматор сочетает длины ${STOCK_OPTIONS[s.system].join(", ")} мм, чтобы отходов было меньше всего.`))}
        {card("single", T("Üks pikkus", "Single length", "Одна длина"), T("Lihtsam objektil", "Simpler on site", "Проще на объекте"),
          T(`Kõik profiilid ${longest} mm — paigaldajal on üks tootekood.`, `All bars ${longest} mm, so the installers handle one article code.`, `Все профили ${longest} мм — у монтажников один артикул.`))}
      </div>
      {preset === "custom" || open ? (
        <LengthPicker s={s} set={set} tr={tr} allowCustom={allowCustom} />
      ) : (
        <button type="button" onClick={() => setOpen(true)} className="mt-2 text-sm underline text-muted-foreground hover:text-foreground">
          {tr(T("Vali pikkused ise", "Choose lengths myself", "Выбрать длины самому"))}
        </button>
      )}
    </fieldset>
  );
}

const purchaseText = (o: PurchaseOption) => o.purchase.map((p) => `${p.count} × ${p.length} mm`).join(" + ");

/** "Recommended purchase": the lowest-waste mix, compared with buying a single length. */
export function RecommendedPurchase({ r, s, set, tr }: { r: WarmotechResult; s: Settings; set: (p: Partial<Settings>) => void; tr: TrFn }) {
  const o = r.options;
  if (!o || o.single.bars === 0) return null;
  const { mix, single } = o;
  const len = single.lengths[0];
  const saveM = (single.purchasedMm - mix.purchasedMm) / 1000;
  const preset = presetOf(s);
  const use = (p: Exclude<Preset, "custom">) => set({ lengths: { ...s.lengths, [s.system]: presetLengths(s.system, p) } });
  const saves = saveM > 0.0005;
  return (
    <div className="mt-4 rounded-sm border-2 border-accent bg-background p-4">
      <div className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{tr(T("Soovitatav ost", "Recommended purchase", "Рекомендуемая покупка"))}</div>
      <p className="mt-1">
        <span className="font-semibold">{tr(T("Optimaalne segu", "Optimal mix", "Оптимальное сочетание"))}:</span>{" "}
        <span className="font-display text-2xl leading-tight">{purchaseText(mix)}</span>{" "}
        <span className="whitespace-nowrap text-sm">· {fmt(mix.wastePct, 1)} % {tr(T("jääki", "waste", "отходов"))}</span>
      </p>
      <p className="mt-2 text-sm text-foreground/80">
        {saves
          ? tr(T(
            `Ainult ${len} mm profiilidega oleks vaja ${single.bars} profiili (${fmt(single.wastePct, 1)} % jääki). Soovitatud segu säästab ${fmt(saveM, 1)} m profiili.`,
            `Buying only ${len} mm bars would require ${single.bars} bars (${fmt(single.wastePct, 1)} % waste). The recommended mix saves ${fmt(saveM, 1)} m of profile.`,
            `Только из профилей ${len} мм понадобится ${single.bars} шт. (${fmt(single.wastePct, 1)} % отходов). Рекомендуемое сочетание экономит ${fmt(saveM, 1)} м профиля.`))
          : tr(T(
            `Siin ei säästa segu midagi: ainult ${len} mm profiile on samuti ${single.bars} (${fmt(single.wastePct, 1)} % jääki), nii et lihtsam on tellida üht pikkust.`,
            `A mix saves nothing here: only ${len} mm bars is also ${single.bars} bars (${fmt(single.wastePct, 1)} % waste), so ordering one length is simpler.`,
            `Здесь сочетание ничего не экономит: только ${len} мм — тоже ${single.bars} шт. (${fmt(single.wastePct, 1)} % отходов), проще заказать одну длину.`))}
      </p>
      <div className="wt-noprint mt-3 flex flex-wrap gap-2">
        {saves && preset !== "mix" && (
          <button type="button" onClick={() => use("mix")} className="rounded-sm bg-accent px-3 py-2 text-sm font-bold uppercase text-accent-foreground">{tr(T("Kasuta seda segu", "Use this mix", "Использовать это сочетание"))}</button>
        )}
        {preset !== "single" && (
          <button type="button" onClick={() => use("single")} className="rounded-sm border-2 border-border px-3 py-2 text-sm font-bold uppercase hover:border-accent">{tr(T(`Ainult ${len} mm`, `Only ${len} mm`, `Только ${len} мм`))}</button>
        )}
        {(preset === "mix" || (!saves && preset === "single")) && (
          <span className="self-center text-sm font-semibold">✓ {tr(T("Arvutus kasutab seda", "The result below uses this", "Расчёт ниже использует это"))}</span>
        )}
      </div>
    </div>
  );
}

export function SettingsFields({ s, set, tr, showKerf = false }: { s: Settings; set: (p: Partial<Settings>) => void; tr: TrFn; showKerf?: boolean }) {
  const u = s.system === "pro" ? PRO_U[s.kind][s.height] : MFRAME_U[s.width];
  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {s.system === "pro" ? (<>
          <label className="flex flex-col gap-1 text-sm font-semibold">{tr(T("Süsteem", "System", "Система"))}
            <select value={s.kind} onChange={(e) => set({ kind: e.target.value as ProKind })} className={field}><option value="pro">PRO (20 mm XPS)</option><option value="pro_plus">PRO+ (30 mm XPS)</option></select></label>
          <label className="flex flex-col gap-1 text-sm font-semibold">{tr(T("Profiili kõrgus", "Profile height", "Высота профиля"))}
            <select value={s.height} onChange={(e) => set({ height: Number(e.target.value) as ProHeight })} className={field}>{[70, 80, 90, 100].map((h) => <option key={h} value={h}>{h} mm</option>)}</select></label>
          <label className="col-span-2 flex flex-col gap-1 text-sm font-semibold sm:col-span-1">{tr(T("Sein", "Wall", "Стена"))}
            <select value={s.wall} onChange={(e) => set({ wall: e.target.value as WallType })} className={field}>{WALLS.map((w) => <option key={w.id} value={w.id}>{tr(w.name)}</option>)}</select></label>
        </>) : (<>
          <label className="flex flex-col gap-1 text-sm font-semibold">{tr(T("Väljaaste", "Projection", "Вынос"))}
            <select value={s.width} onChange={(e) => set({ width: Number(e.target.value) as MFrameWidth })} className={field}>{[150, 200, 280].map((w) => <option key={w} value={w}>{w} mm</option>)}</select></label>
          <label className="flex flex-col gap-1 text-sm font-semibold">{tr(T("Paigaldusvahe, mm", "Installation gap, mm", "Монтажный зазор, мм"))}
            <input type="number" min={0} max={40} value={s.gap} onChange={(e) => set({ gap: Math.min(40, num(e.target.value)) })} className={field} /></label>
        </>)}
        {showKerf && (
          <label className="flex flex-col gap-1 text-sm font-semibold">{tr(T("Saetee, mm", "Saw kerf, mm", "Пропил, мм"))}
            <input type="number" min={0} max={10} step={1} value={s.kerf} onChange={(e) => set({ kerf: Math.min(10, num(e.target.value)) })} className={field} /></label>
        )}
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        {s.system === "pro"
          ? tr(T("Mõõdud = seinaava laius ja kõrgus.", "Sizes = wall opening width and height.", "Размеры = ширина и высота проёма в стене."))
          : tr(T("Mõõdud = akna raami laius ja kõrgus; vahe lisatakse mõlemale küljele.", "Sizes = window frame width and height; the gap is added on each side.", "Размеры = ширина и высота оконной рамы; зазор добавляется с каждой стороны."))}
        {" "}U = {fmt(u, 2)} W/(m²·K).
      </p>
      <OrderPresets key={s.system} s={s} set={set} tr={tr} allowCustom={showKerf} />
    </>
  );
}

const LAYOUT: Record<CornerStrategy, { name: Tri; sub: Tri }> = {
  horizontal_sill: { name: T("Rõhtprofiilid üle nurkade", "Horizontal bars over the corners", "Горизонтальные через углы"), sub: T("Alumine ja ülemine üle kogu laiuse, küljed nende vahel", "Bottom and top run the full width, sides fit between", "Нижний и верхний на всю ширину, боковые между ними") },
  vertical_jamb: { name: T("Külgprofiilid üle nurkade", "Vertical bars over the corners", "Вертикальные через углы"), sub: T("Küljed üle kogu kõrguse, alumine ja ülemine nende vahel", "Sides run the full height, bottom and top fit between", "Боковые на всю высоту, нижний и верхний между ними") },
};
const summaryText = (c: CutSummary) => c.purchase.map((p) => `${p.count} × ${p.length} mm`).join(" + ") || "0";
const choiceBtn = (on: boolean) => `flex-1 rounded-sm border-2 px-4 py-3 text-left transition-colors ${on ? "border-accent bg-accent text-accent-foreground" : "border-border hover:border-accent"}`;

/** Joining offcuts, the corner layout (M FRAME) and supports (PRO): the choices that change the cutting plan. */
export function CuttingChoices({ r, s, set, tr }: { r: WarmotechResult; s: Settings; set: (p: Partial<Settings>) => void; tr: TrFn }) {
  const min = r.minJointPartMm ?? MIN_JOINT_PART_MM;
  const joins = s.joins !== false;
  const w = r.wholeOnly;
  const supportsOn = typeof s.supports === "boolean" ? s.supports : !!r.supports;
  return (
    <div className="mt-4 space-y-4 rounded-sm border-2 border-border bg-background p-4">
      <fieldset>
        <legend className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{tr(T("Profiilide jätkamine", "Joining profiles", "Стыковка профилей"))}</legend>
        <div className="wt-noprint mt-2 flex flex-col gap-2 sm:flex-row">
          <button type="button" aria-pressed={joins} onClick={() => set({ joins: true })} className={choiceBtn(joins)}>
            <span className="block font-bold">{joins ? "✓ " : ""}{tr(T("Jätka jääkidest", "Join offcuts", "Стыковать остатки"))}</span>
            <span className="block text-sm opacity-80">{tr(T(`Kui see säästab profiili; iga osa vähemalt ${min} mm`, `When it saves profile; every part at least ${min} mm`, `Когда это экономит профиль; каждая часть не короче ${min} мм`))}</span>
          </button>
          <button type="button" aria-pressed={!joins} onClick={() => set({ joins: false })} className={choiceBtn(!joins)}>
            <span className="block font-bold">{!joins ? "✓ " : ""}{tr(T("Ainult terved detailid", "Whole pieces only", "Только целые детали"))}</span>
            <span className="block text-sm opacity-80">{tr(T("Jätk ainult profiilist pikemal detailil", "A joint only where a piece is longer than a bar", "Стык только у детали длиннее профиля"))}</span>
          </button>
        </div>
        <p className="mt-2 text-sm">
          {joins && w
            ? tr(T(
              `Jätkudega: ${summaryText(r)} (${fmt(r.wastePct, 1)} % jääki, ${r.joints} jätket). Ainult tervetest detailidest: ${summaryText(w)} (${fmt(w.wastePct, 1)} % jääki) — jätkamine säästab ${fmt((w.purchasedMm - r.purchasedMm) / 1000, 1)} m profiili.`,
              `With joints: ${summaryText(r)} (${fmt(r.wastePct, 1)} % waste, ${r.joints} joints). Whole pieces only: ${summaryText(w)} (${fmt(w.wastePct, 1)} % waste) — joining saves ${fmt((w.purchasedMm - r.purchasedMm) / 1000, 1)} m of profile.`,
              `Со стыками: ${summaryText(r)} (${fmt(r.wastePct, 1)} % отходов, стыков ${r.joints}). Только целые детали: ${summaryText(w)} (${fmt(w.wastePct, 1)} % отходов) — стыковка экономит ${fmt((w.purchasedMm - r.purchasedMm) / 1000, 1)} м профиля.`))
            : joins
              ? tr(T("Siin ei säästa jätkamine midagi, nii et kõik detailid on terved.", "Joining saves nothing here, so every piece is whole.", "Здесь стыковка ничего не экономит, поэтому все детали целые."))
              : tr(T("Kõik detailid lõigatakse tervena.", "Every piece is cut whole.", "Все детали режутся целыми."))}
          {r.joints > 0 && " " + tr(T("Jätked liimitakse; kinnitusava kuni 100–200 mm jätkust (juhend §6).", "Joints are glued; a fixing hole within 100–200 mm of each joint (manual §6).", "Стыки проклеиваются; крепёжное отверстие в 100–200 мм от стыка (инструкция §6)."))}
        </p>
      </fieldset>

      {r.strategy ? (
        <fieldset>
          <legend className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{tr(T("Nurgalahendus", "Corner layout", "Угловое решение"))}</legend>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            {(["horizontal_sill", "vertical_jamb"] as const).map((k) => {
              const on = r.strategy!.best === k;
              const c = r.strategy!.layouts[k];
              return (
                <button key={k} type="button" aria-pressed={on} onClick={() => set({ corner: k === r.strategy!.recommended ? "auto" : k })} className={choiceBtn(on)}>
                  <span className="flex flex-wrap items-baseline gap-x-2"><span className="font-bold">{on ? "✓ " : ""}{tr(LAYOUT[k].name)}</span>
                    {k === r.strategy!.recommended && <span className="text-xs font-bold uppercase tracking-widest opacity-80">{tr(T("Soovitus", "Recommended", "Рекомендуем"))}</span>}</span>
                  <span className="block text-sm opacity-80">{tr(LAYOUT[k].sub)}</span>
                  <span className="mt-1 block text-sm font-semibold">{summaryText(c)} · {fmt(c.wastePct, 1)} % {tr(T("jääki", "waste", "отходов"))}</span>
                </button>
              );
            })}
          </div>
          {r.strategy.layouts.horizontal_sill.purchasedMm === r.strategy.layouts.vertical_jamb.purchasedMm && (
            <p className="mt-2 text-sm">{tr(T("Mõlemad viisid ostavad sama palju — vali see, mis paigaldajale sobib.", "Both ways buy the same — pick the one that suits the installer.", "Оба варианта требуют одинаково — выберите удобный монтажнику."))}</p>
          )}
        </fieldset>
      ) : s.edges === "bottom" ? null : (
        <p className="text-sm"><b>{tr(T("Nurgad", "Corners", "Углы"))}:</b> {tr(T("alumine ja ülemine profiil ulatuvad 80 mm üle külgede — nii nõuab Warmotechi PRO/PRO+ juhend (§3, §7), teist viisi ei arvutata.", "the bottom and top profiles run 80 mm past the sides — Warmotech's PRO/PRO+ instructions require this (§3, §7), so no other layout is calculated.", "нижний и верхний профили выходят на 80 мм за боковые — так требует инструкция Warmotech PRO/PRO+ (§3, §7), другой вариант не считается."))}</p>
      )}

      {r.system === "pro" && (
        <fieldset>
          <legend className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{tr(T("Profiil akna ümber", "Profile around the window", "Профиль вокруг окна"))}</legend>
          <div className="wt-noprint mt-2 flex flex-col gap-2 sm:flex-row">
            {([["frame", T("Kõik 4 külge", "All 4 sides", "Все 4 стороны"), T("Alumine, ülemine ja küljed (juhend §3, §7)", "Bottom, top and sides (manual §3, §7)", "Низ, верх и бока (инструкция §3, §7)")],
              ["bottom", T("Ainult alumine serv", "Bottom edge only", "Только нижний край"), T("Tasandustala tugiklotsidel; külgi ja ülaosa ei profileerita", "Levelling beam on supports; no sides or top", "Выравнивающая балка на опорах; без боков и верха")]] as const).map(([k, name, sub]) => {
              const on = (s.edges ?? "frame") === k;
              return <button key={k} type="button" aria-pressed={on} onClick={() => set({ edges: k })} className={choiceBtn(on)}>
                <span className="block font-bold">{on ? "✓ " : ""}{tr(name)}</span><span className="block text-sm opacity-80">{tr(sub)}</span>
              </button>;
            })}
          </div>
          {s.edges === "bottom" && (
            <label className="mt-3 flex flex-wrap items-center gap-2 text-sm font-semibold">
              {tr(T("Tugiklotsi kõrgus", "Support height", "Высота опоры"))}
              <input type="number" min={PRO_SUPPORT_MM} max={PRO_SUPPORT_MAX_MM} step={10} value={s.supportMm ?? PRO_SUPPORT_MM}
                onChange={(e) => { const n = Number(e.target.value); if (Number.isFinite(n)) set({ supportMm: n }); }}
                onBlur={(e) => set({ supportMm: Math.min(PRO_SUPPORT_MAX_MM, Math.max(PRO_SUPPORT_MM, Number(e.target.value) || PRO_SUPPORT_MM)) })}
                className="h-10 w-24 rounded-sm border-2 border-border bg-background px-2 text-base font-bold" aria-label={tr(T("Tugiklotsi kõrgus mm", "Support height mm", "Высота опоры мм"))} />
              mm <span className="font-normal text-muted-foreground">{tr(T(`(vähemalt ${PRO_SUPPORT_MM} mm, ${PRO_SUPPORTS_PER_OPENING} akna kohta, alati kaasas)`, `(at least ${PRO_SUPPORT_MM} mm, ${PRO_SUPPORTS_PER_OPENING} per window, always included)`, `(не менее ${PRO_SUPPORT_MM} мм, ${PRO_SUPPORTS_PER_OPENING} на окно, всегда включены)`))}{r.supportCount ? ` — ${r.supportCount} ${tr(T("tk", "pcs", "шт"))}` : ""}</span>
            </label>
          )}
        </fieldset>
      )}

      {r.system === "pro" && s.edges !== "bottom" && (
        <div>
          <label className="flex items-start gap-2 text-sm font-semibold">
            <input type="checkbox" checked={supportsOn} onChange={(e) => set({ supports: e.target.checked === !!r.supports ? null : e.target.checked })} className="mt-1 h-4 w-4 accent-accent" />
            <span>{tr(T(`Tugiklotsid alumise profiili alla (${PRO_SUPPORT_MM} mm, ${PRO_SUPPORTS_PER_OPENING} akna kohta)`, `Supports under the bottom profile (${PRO_SUPPORT_MM} mm, ${PRO_SUPPORTS_PER_OPENING} per window)`, `Опоры под нижний профиль (${PRO_SUPPORT_MM} мм, ${PRO_SUPPORTS_PER_OPENING} на окно)`))}{r.supportCount ? ` — ${r.supportCount} ${tr(T("tk", "pcs", "шт"))}` : ""}</span>
          </label>
          <p className="ml-6 text-xs text-muted-foreground">
            {r.supports
              ? tr(T("Sellel seinal kohustuslik (juhend §8). Lõigatakse jääkidest; posti all lisa üks juurde.", "Required on this wall (manual §8). Cut from offcuts; add one under each mullion.", "Обязательны для этой стены (инструкция §8). Нарезаются из остатков; под импост добавьте ещё одну."))
              : tr(T("Muul seinal vaja siis, kui sein on akna koormuspunktides ebatasane (juhend §8).", "On other walls needed where the wall is uneven at the window load points (manual §8).", "На других стенах нужны, если стена неровная в точках нагрузки окна (инструкция §8)."))}
          </p>
          {r.supports && !supportsOn && <p className="ml-6 mt-1 text-sm font-bold">{tr(T("Hoiatus: juhendi järgi on tugiklotsid sellel seinal kohustuslikud.", "Warning: the manual makes supports mandatory on this wall.", "Внимание: по инструкции опоры для этой стены обязательны."))}</p>}
        </div>
      )}
    </div>
  );
}

export function Summary({ r, tr }: { r: WarmotechResult; tr: TrFn }) {
  return (
    <>
      <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{tr(T("Osta profiile", "Profiles to buy", "Купить профилей"))}</div>
          {r.purchase.length <= 1 ? (
            <div className="font-display text-5xl leading-none">{r.bars} <span className="text-xl">× {r.purchase[0]?.length ?? r.stockMm} mm</span></div>
          ) : (
            <div className="flex flex-wrap items-baseline gap-x-3 font-display text-4xl leading-none">
              {r.purchase.map((p, i) => <span key={p.length}>{i > 0 && <span className="text-xl text-muted-foreground">+ </span>}{p.count} <span className="text-lg">× {p.length} mm</span></span>)}
            </div>
          )}
        </div>
        <div className="text-sm text-foreground/80">
          {tr(T("Aknaid", "Windows", "Окон"))}: <b>{r.openings}</b> · {tr(T("profiili kokku", "profile total", "профиля всего"))}: <b>{fmt(r.demandMm / 1000, 1)} m</b> · {tr(T("ostad", "you buy", "покупаете"))}: <b>{fmt(r.purchasedMm / 1000, 1)} m</b> · {tr(T("jääk", "offcut", "остаток"))}: <b>{fmt(r.wastePct, 0)} %</b>
          {r.joints > 0 && <> · {tr(T("jätke", "joints", "стыков"))}: <b>{r.joints}</b></>}
        </div>
      </div>
    </>
  );
}

export function BomTable({ bom, tr }: { bom: BomLine[]; tr: TrFn }) {
  return (
    <table className="mt-4 w-full text-sm">
      <tbody>
        {bom.map((l, i) => (
          <tr key={`${l.id}-${i}`} className="border-t border-border align-top">
            <td className="py-2 pr-3">
              <div className="font-semibold">{tr(ITEM[l.id])}</div>
              {l.spec && <div className="text-muted-foreground">{l.spec}</div>}
              {NOTE[l.id] && <div className="text-xs text-muted-foreground">{tr(NOTE[l.id])}</div>}
            </td>
            <td className="whitespace-nowrap py-2 text-right font-display text-lg">{l.qty == null ? "—" : <>{l.qty} <span className="text-sm">{tr(UNIT[l.unit])}</span></>}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function bomText(r: WarmotechResult, head: string, ops: string[], tr: TrFn) {
  const items = r.bom.map((l) => `- ${tr(ITEM[l.id])}${l.spec ? ` (${l.spec})` : ""}: ${l.qty == null ? tr(T("vt märkust", "see note", "см. примечание")) : `${l.qty} ${tr(UNIT[l.unit])}`}`);
  return [head, ...ops, "", ...items].join("\n");
}

export function settingsHead(s: Settings, tr: TrFn) {
  const head = s.system === "pro"
    ? `Warmotech ${s.kind === "pro" ? "PRO" : "PRO+"} ${s.height} — ${tr(WALLS.find((w) => w.id === s.wall)!.name)}`
    : `Warmotech M FRAME ${s.width} mm, ${tr(T("vahe", "gap", "зазор"))} ${s.gap} mm`;
  const edge = s.system === "pro" && s.edges === "bottom" ? ` · ${tr(T("ainult alumine serv", "bottom edge only", "только нижний край"))}, ${tr(T("tugiklotsid", "supports", "опоры"))} ${s.supportMm ?? PRO_SUPPORT_MM} mm` : "";
  return `${head}${edge} · ${tr(T("profiilid", "profiles", "профили"))} ${lengthsFor(s).join(" / ")} mm`;
}
