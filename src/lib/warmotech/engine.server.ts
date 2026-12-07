// Warmotech frame material estimator — server only, never shipped to the browser.
// M FRAME rules are ported from TheOptimator (packages/mframe-core), which follows the M FRAME
// installation manual 002-MI-2022-07-26 and datasheet 002-AND-2023-01-02.
// PRO / PRO+ rules follow Warmotech's "PRO/PRO+ system assembly instructions" Nr. 002-MI-2024-07-19
// and datasheets 009/010-AND-2024-02-05. Anything those documents do not give a number for is
// returned as a note, never as an invented quantity.
import {
  MFRAME_U, MIN_JOINT_PART_MM, PRO_SUPPORT_MM, PRO_SUPPORT_MAX_MM, PRO_SUPPORTS_PER_OPENING, PRO_U, STOCK_MM, STOCK_OPTIONS,
  type BarCut, type BarPattern, type CutSummary, type Purchase, type PurchaseOption, type BomLine, type CornerStrategy, type MFrameWidth, type Opening, type PieceRow,
  type ProEdges, type ProHeight, type ProKind, type Role, type WallType, type WarmotechInput, type WarmotechResult,
} from "./types";

export { STOCK_MM };
export const MIN_OFFCUT_MM = MIN_JOINT_PART_MM; // Estplast rule: joined parts and reusable offcuts ≥ 300 mm
export const MFRAME_THICKNESS_MM = 40; // M FRAME profile thickness (datasheet)

/** §5: minimum SFS Intec FB-FK-T30 screw length (mm) by wall and profile height. */
export function proScrewLengthMm(wall: WallType, kind: ProKind, height: ProHeight): number {
  const long = kind === "pro" ? height >= 90 : height >= 100;
  const table: Record<WallType, [number, number]> = {
    concrete: [122, 152], ceramic: [182, 212], silicate: [152, 182], ceramsite: [182, 212], aerated: [182, 212],
  };
  return table[wall][long ? 1 : 0];
}
/** §8: supports under the bottom profile are mandatory on these walls. */
export const supportsRequired = (wall: WallType) => wall === "ceramic" || wall === "ceramsite" || wall === "aerated";

export type Piece = { label: string; role: Role; length: number };

/** M FRAME frame members (Optimator frame.ts); W, H = window frame size. */
export function mframePieces(o: Opening, strategy: CornerStrategy, gap: number): Piece[] {
  const t = MFRAME_THICKNESS_MM;
  const wf = strategy === "horizontal_sill" ? o.width + 2 * gap + 2 * t : o.width + 2 * gap;
  const hf = strategy === "horizontal_sill" ? o.height + 2 * gap : o.height + 2 * gap + 2 * t;
  return repeat(o, wf, hf);
}

/** PRO/PRO+ (§3, §7): bottom and top = opening width + 2 × 80 mm, sides = opening height. */
export function proPieces(o: Opening): Piece[] {
  return repeat(o, o.width + 160, o.height);
}

function repeat(o: Opening, wf: number, hf: number): Piece[] {
  const out: Piece[] = [];
  for (let q = 0; q < Math.max(0, Math.floor(o.qty)); q++) {
    out.push({ label: o.label, role: "bottom", length: wf }, { label: o.label, role: "top", length: wf }, { label: o.label, role: "left", length: hf }, { label: o.label, role: "right", length: hf });
  }
  return out;
}

export type CutResult = {
  bars: number; joints: number; scrapMm: number; leftoversMm: number[]; demandMm: number; patterns: BarPattern[];
  purchase: Purchase[]; purchasedMm: number;
  /** Set when joining was used because it buys less: the same pieces cut whole (joins only for pieces longer than a bar). */
  wholeOnly?: CutResult;
};

const uniqLengths = (stock: number | number[]) => {
  const list = [...new Set((Array.isArray(stock) ? stock : [stock]).filter((n) => n > 0).map(Math.round))].sort((a, b) => a - b);
  return list.length ? list : [STOCK_MM];
};

/**
 * Cutting with one or more bar lengths, with or without joining offcuts.
 * Each allowed length is tried as the bar new pieces are opened on; afterwards every bar is swapped for the
 * shortest allowed length its cuts still fit. Whole pieces are the default; joined pieces (every part
 * ≥ `minPart`) are used only when they buy less profile, and then `wholeOnly` shows what whole pieces would cost.
 */
export function cutPieces(pieces: Piece[], stock: number | number[] = STOCK_MM, minPart = MIN_OFFCUT_MM, kerf = 0, joins = true): CutResult {
  const lengths = uniqLengths(stock);
  const whole = bestOpen(pieces, lengths, minPart, kerf, 0);
  if (!joins) return whole;
  // Joining two offcuts, then also continuing an offcut from a new bar: the cheaper wins, ties go to fewer joints.
  let best = whole;
  for (const level of [1, 2] as const) {
    const r = bestOpen(pieces, lengths, minPart, kerf, level);
    if (r.purchasedMm < best.purchasedMm || (r.purchasedMm === best.purchasedMm && (r.bars < best.bars || (r.bars === best.bars && r.joints < best.joints)))) best = r;
  }
  return best === whole ? whole : { ...best, wholeOnly: whole };
}

/** 0 = whole pieces only, 1 = may join two offcuts, 2 = may also continue an offcut from a new bar. */
type JoinLevel = 0 | 1 | 2;

function bestOpen(pieces: Piece[], lengths: number[], minPart: number, kerf: number, joins: JoinLevel): CutResult {
  const longest = cutWith(pieces, lengths[lengths.length - 1], lengths, minPart, kerf, joins);
  let best = longest;
  for (const open of lengths.slice(0, -1)) {
    const r = cutWith(pieces, open, lengths, minPart, kerf, joins);
    if (r.joints <= longest.joints && (r.purchasedMm < best.purchasedMm || (r.purchasedMm === best.purchasedMm && r.bars < best.bars))) best = r;
  }
  return best;
}

/**
 * Greedy cutting with a shared offcut pool, longest pieces first. A piece goes into the tightest offcut it fits;
 * with `joins` it may also be made of two offcuts, or an offcut continued from a new bar — never with a part
 * shorter than `minPart`. When a split would leave a short part, the first part is shortened so the second is
 * exactly `minPart`; what is left on that bar stays in the pool for supports and short pieces.
 * Pieces longer than a bar are made from full bars plus a remainder (same short-part rule).
 * Every bar is tracked so the workshop gets a bar-by-bar cutting list.
 */
function cutWith(pieces: Piece[], open: number, lengths: number[], minPart: number, kerf: number, joins: JoinLevel): CutResult {
  const bars: { cuts: BarCut[]; rest: number }[] = [];
  const shortest = pieces.reduce((m, p) => Math.min(m, p.length), Infinity);
  const keepFrom = Math.min(minPart, shortest); // offcuts this long can still take a piece
  // Bars with a usable offcut, sorted by what is left (ascending) so look-ups are binary searches.
  const pool: number[] = [];
  let joints = 0;
  const lower = (rest: number) => { let lo = 0, hi = pool.length; while (lo < hi) { const m = (lo + hi) >> 1; if (bars[pool[m]].rest < rest) lo = m + 1; else hi = m; } return lo; };
  const drop = (i: number) => { for (let k = lower(bars[i].rest); k < pool.length && bars[pool[k]].rest === bars[i].rest; k++) if (pool[k] === i) { pool.splice(k, 1); return; } };
  const keep = (i: number) => { if (bars[i].rest >= keepFrom) pool.splice(lower(bars[i].rest), 0, i); };
  const take = (i: number, c: BarCut) => { const b = bars[i]; drop(i); b.cuts.push(c); b.rest = Math.max(0, b.rest - c.length - kerf); keep(i); };
  const openBar = () => bars.push({ cuts: [], rest: open }) - 1;
  const cut = (p: Piece, length: number, joined: boolean): BarCut => ({ label: p.label, role: p.role, length, ...(joined ? { joined: true } : {}) });
  /** Tightest offcut that still holds `need` (optionally not bar `skip`). */
  const tightest = (need: number, skip = -1) => {
    for (let k = lower(need); k < pool.length; k++) if (pool[k] !== skip) return pool[k];
    return -1;
  };
  /** The two longest offcuts. */
  const longestTwo = () => [pool.length ? pool[pool.length - 1] : -1, pool.length > 1 ? pool[pool.length - 2] : -1] as const;

  /** Places `need` mm of piece `p`; returns how many parts it was made of. */
  const place = (p: Piece, need: number, joined: boolean): number => {
    const fit = tightest(need);
    if (fit >= 0) { take(fit, cut(p, need, joined)); return 1; }
    if (joins > 0 && need >= 2 * minPart) {
      const [a, b] = longestTwo();
      // Two offcuts: the longest gives as much as it can while leaving at least minPart for the second
      // (if the two longest cannot do it, no pair can).
      if (a >= 0 && bars[a].rest >= minPart) {
        const first = Math.min(bars[a].rest, need - minPart);
        if (first >= minPart && b >= 0 && need - first <= bars[b].rest) {
          take(a, cut(p, first, true));
          take(tightest(need - first, a), cut(p, need - first, true));
          return 2;
        }
        // An offcut continued from a new bar: use the offcut as far as the short-part rule allows.
        if (joins === 2 && first >= minPart && need - first <= open) {
          take(a, cut(p, first, true));
          take(openBar(), cut(p, need - first, true));
          return 2;
        }
      }
    }
    take(openBar(), cut(p, need, joined));
    return 1;
  };

  for (const p of [...pieces].sort((a, b) => b.length - a.length)) {
    let need = p.length;
    if (need <= open) { joints += place(p, need, false) - 1; continue; }
    // Longer than a bar: full bars, the last one shortened if the remainder would be under minPart.
    const full = Math.floor(need / open);
    let rem = need - full * open;
    const parts = Array<number>(full).fill(open);
    if (rem > 0 && rem < minPart && open - (minPart - rem) >= minPart) { parts[full - 1] = open - (minPart - rem); rem = minPart; }
    for (const len of parts) take(openBar(), cut(p, len, true));
    need = rem;
    const made = parts.length + (need > 0 ? place(p, need, true) : 0);
    joints += made - 1;
  }

  // Swap each bar for the shortest allowed length its cuts fit (a saw cut is needed between pieces, not after the last).
  const sized = bars.map((b) => {
    const used = b.cuts.reduce((s, c) => s + c.length, 0);
    const need = used + kerf * Math.max(0, b.cuts.length - 1);
    const stock = lengths.find((l) => l >= need) ?? open;
    return { cuts: [...b.cuts].sort((x, y) => y.length - x.length), stock, rest: Math.max(0, stock - used - kerf * b.cuts.length) };
  });
  const groups = new Map<string, BarPattern>();
  const bought = new Map<number, number>();
  let scrapMm = 0;
  const leftoversMm: number[] = [];
  for (const b of sized) {
    const restKind: BarPattern["restKind"] = b.rest >= minPart ? "offcut" : b.rest > 0 ? "scrap" : "none";
    if (restKind === "offcut") leftoversMm.push(b.rest); else scrapMm += b.rest;
    bought.set(b.stock, (bought.get(b.stock) ?? 0) + 1);
    const key = JSON.stringify([b.stock, b.cuts, b.rest]);
    const g = groups.get(key);
    if (g) g.count++; else groups.set(key, { count: 1, stock: b.stock, cuts: b.cuts, rest: b.rest, restKind });
  }
  const purchase = [...bought].map(([length, count]) => ({ length, count })).sort((a, b) => b.length - a.length);
  return {
    bars: bars.length, joints, scrapMm,
    leftoversMm: leftoversMm.sort((a, b) => b - a),
    demandMm: pieces.reduce((s, p) => s + p.length, 0),
    patterns: [...groups.values()].sort((a, b) => b.stock - a.stock || b.count - a.count),
    purchase, purchasedMm: purchase.reduce((s, p) => s + p.length * p.count, 0),
  };
}

/** Plain lengths version (kept for tests and simple checks). */
export const cutBars = (lengths: number[], stock: number | number[] = STOCK_MM, minPiece = MIN_OFFCUT_MM) =>
  cutPieces(lengths.map((length) => ({ label: "", role: "bottom" as Role, length })), stock, minPiece);

/** M FRAME holders along one horizontal edge — Appendix 1: 200 mm from corners, ≤ 800 mm apart. */
export const holdersHorizontal = (len: number) => (len <= 400 ? 2 : Math.floor((len - 400) / 800) + 2);
/** M FRAME holders per side by frame height (Appendix 1 side diagrams). */
export const holdersVertical = (h: number) => (h <= 600 ? 1 : h <= 1200 ? 2 : h <= 2000 ? 3 : 3 + Math.ceil((h - 2000) / 800));

/** PRO/PRO+ §3: wall screw holes 150–200 mm from both ends, ≤ 700 mm apart (150 mm used — the safe side). */
export const proScrewsPerPiece = (len: number) => Math.max(2, Math.ceil(Math.max(0, len - 300) / 700) + 1);

export type MFrameInput = { openings: Opening[]; width: MFrameWidth; gap: number; kerf?: number; lengths?: number[]; joins?: boolean; corner?: "auto" | CornerStrategy };
export type MFrameStrategyResult = CutResult & { strategy: CornerStrategy; pieces: Piece[]; wallHolders: number; bottomHolders: number; bom: BomLine[] };
/** `best` = the layout used (the user's choice, or the cheaper one on "auto"); `recommended` = the cheaper one. */
export type MFrameResult = { best: MFrameStrategyResult; other: MFrameStrategyResult; recommended: CornerStrategy; openings: number };

export function estimateMFrame(input: MFrameInput): MFrameResult {
  const openings = clean(input.openings);
  const count = openings.reduce((s, o) => s + o.qty, 0);
  const run = (strategy: CornerStrategy): MFrameStrategyResult => {
    const pieces = openings.flatMap((o) => mframePieces(o, strategy, input.gap));
    const cut = cutPieces(pieces, input.lengths ?? STOCK_MM, MIN_OFFCUT_MM, input.kerf ?? 0, input.joins ?? true);
    let wallHolders = 0, bottomHolders = 0;
    for (const o of openings) {
      const [b, , l] = mframePieces({ ...o, qty: 1 }, strategy, input.gap);
      const bottom = holdersHorizontal(b.length);
      wallHolders += o.qty * (2 * bottom + 2 * holdersVertical(l.length));
      bottomHolders += o.qty * bottom;
    }
    const holder = input.width <= 190 ? "M120" : "M180";
    const bom: BomLine[] = [
      ...profileLines(cut.purchase, `M FRAME ${input.width}`),
      { id: "wallHolder", qty: wallHolders, unit: "pcs" },
      { id: "bottomHolder", qty: bottomHolders, unit: "pcs", spec: holder },
      { id: "concreteScrew", qty: wallHolders * 2, unit: "pcs", spec: "SFS Intec FB-FK-T30 7,5 mm" },
      { id: "holderScrew", qty: wallHolders * 4, unit: "pcs", spec: "Essve 4,5 × 40 mm C4" },
      { id: "cornerScrew", qty: count * 8, unit: "pcs", spec: "Essve 5,0 × 80 mm C4" },
      { id: "kps", qty: count * 12, unit: "pcs", spec: "Wkret-met KPS-FAST-S 8 × 80 mm" },
      { id: "adhesive", qty: count > 0 ? 1 : 0, unit: "pack", spec: "Olive MP-20HM" },
    ];
    return { ...cut, strategy, pieces, wallHolders, bottomHolders, bom };
  };
  const h = run("horizontal_sill"), v = run("vertical_jamb");
  const hBetter = h.purchasedMm < v.purchasedMm || (h.purchasedMm === v.purchasedMm && (h.bars < v.bars || (h.bars === v.bars && h.joints <= v.joints)));
  const recommended: CornerStrategy = hBetter ? "horizontal_sill" : "vertical_jamb";
  const used = input.corner && input.corner !== "auto" ? input.corner : recommended;
  return { best: used === "horizontal_sill" ? h : v, other: used === "horizontal_sill" ? v : h, recommended, openings: count };
}

export type ProInput = { openings: Opening[]; kind: ProKind; height: ProHeight; wall: WallType; kerf?: number; lengths?: number[]; joins?: boolean; supports?: boolean; edges?: ProEdges; supportMm?: number };
export type ProResult = CutResult & { openings: number; pieces: Piece[]; screws: number; screwLength: number; adhesivePacks: number; profileMetres: number; supports: boolean; supportCount: number; supportMm: number; edges: ProEdges; bom: BomLine[] };

/** 600 ml pack ≈ 6 m of profile under optimal conditions (§3: 100 ml per metre). */
export const PRO_ADHESIVE_M_PER_PACK = 6;

/** §8: supports are 150 mm profile pieces; §11 drawings put one under each end of the window frame. */
export function proSupports(o: Opening, length = PRO_SUPPORT_MM): Piece[] {
  return Array.from({ length: Math.max(0, Math.floor(o.qty)) * PRO_SUPPORTS_PER_OPENING }, () => ({ label: o.label, role: "support" as Role, length }));
}

export function estimatePro(input: ProInput): ProResult {
  const openings = clean(input.openings);
  const required = supportsRequired(input.wall);
  const edges: ProEdges = input.edges === "bottom" ? "bottom" : "frame";
  // Bottom-only (Estplast site practice): a levelling beam on vertical supports, so supports are always cut.
  const withSupports = edges === "bottom" ? true : input.supports ?? required;
  const supportMm = Math.min(PRO_SUPPORT_MAX_MM, Math.max(PRO_SUPPORT_MM, Math.round(input.supportMm ?? PRO_SUPPORT_MM)));
  const frame = openings.flatMap(proPieces).filter((p) => edges === "frame" || p.role === "bottom");
  const supportPieces = withSupports ? openings.flatMap((o) => proSupports(o, supportMm)) : [];
  const pieces = [...frame, ...supportPieces];
  const cut = cutPieces(pieces, input.lengths ?? STOCK_MM, MIN_OFFCUT_MM, input.kerf ?? 0, input.joins ?? true);
  // §3/§6: holes 150–200 mm from both ends of every profile part (a joined piece is several profiles),
  // ≤ 700 mm apart; §8: two holes in each support.
  const screws = cut.patterns.reduce((s, p) => s + p.count * p.cuts.reduce((a, c) => a + (c.role === "support" ? 2 : proScrewsPerPiece(c.length)), 0), 0);
  const profileMetres = cut.demandMm / 1000;
  const adhesivePacks = Math.ceil(profileMetres / PRO_ADHESIVE_M_PER_PACK - 1e-9);
  const screwLength = proScrewLengthMm(input.wall, input.kind, input.height);
  const name = `${input.kind === "pro" ? "PRO" : "PRO+"} ${input.height}`;
  const bom: BomLine[] = [
    ...profileLines(cut.purchase, `Warmotech ${name}`),
    { id: "proScrew", qty: screws, unit: "pcs", spec: `SFS Intec FB-FK-T30 7,5 × ${screwLength} mm` },
    { id: "proAdhesive", qty: adhesivePacks, unit: "pack", spec: "Warmotech hybrid 600 ml" },
    { id: "jointScrew", qty: null, unit: "pcs", spec: "4,5 × 60 mm" },
    ...(withSupports ? [{ id: "support", qty: supportPieces.length, unit: "pcs", spec: `${supportMm} mm` } as BomLine] : []),
  ];
  return { ...cut, openings: openings.reduce((s, o) => s + o.qty, 0), pieces, screws, screwLength, adhesivePacks, profileMetres, supports: required, supportCount: supportPieces.length, supportMm, edges, bom };
}

/** One BOM line per bar length bought (a single "0 bars" line when nothing is cut). */
const profileLines = (purchase: Purchase[], name: string): BomLine[] =>
  (purchase.length ? purchase : [{ length: STOCK_MM, count: 0 }]).map((p) => ({ id: "profile", qty: p.count, unit: "bar", spec: `${name} × ${p.length} mm` }));

const clean = (list: Opening[]) => list
  .filter((o) => o.width > 0 && o.height > 0 && o.qty > 0)
  .map((o, i) => ({ ...o, label: o.label.trim() || `#${i + 1}`, qty: Math.floor(o.qty) }));

function pieceRows(pieces: Piece[]): PieceRow[] {
  const map = new Map<string, PieceRow>();
  for (const p of pieces) {
    const key = `${p.label}|${p.role}|${p.length}`;
    const r = map.get(key);
    if (r) r.qty++; else map.set(key, { label: p.label, role: p.role, length: p.length, qty: 1 });
  }
  return [...map.values()];
}

const pct = (bought: number, demand: number) => (bought > 0 ? Math.round((1000 * (bought - demand)) / bought) / 10 : 0);

type Opt = "lengths" | "joins" | "corner" | "supports" | "edges" | "supportMm";
type CalcInput = Required<Omit<WarmotechInput, Opt>> & Pick<WarmotechInput, Opt>;

/** One call for both systems: the shape the site and the public API return. */
export function calculateWarmotech(input: CalcInput): WarmotechResult {
  const sold = uniqLengths(STOCK_OPTIONS[input.system]);
  const lengths = uniqLengths(input.lengths?.length ? input.lengths : sold);
  const r = calculateWith(input, lengths);
  if (sold.length < 2) return r;
  // Recommended purchase: every length sold mixed for least waste, compared with only the longest length.
  const same = (a: number[], b: number[]) => a.length === b.length && a.every((x, i) => x === b[i]);
  const longest = [sold[sold.length - 1]];
  const pick = (l: number[]) => toOption(same(l, lengths) ? r : calculateWith(input, l));
  return { ...r, options: { mix: pick(sold), single: pick(longest) } };
}

const toOption = (r: WarmotechResult): PurchaseOption => ({ lengths: r.lengths, purchase: r.purchase, bars: r.bars, purchasedMm: r.purchasedMm, wastePct: r.wastePct, joints: r.joints });
const summary = (c: CutResult): CutSummary => ({ purchase: c.purchase, bars: c.bars, purchasedMm: c.purchasedMm, wastePct: pct(c.purchasedMm, c.demandMm), joints: c.joints });

function calculateWith(input: CalcInput, lengths: number[]): WarmotechResult {
  const stockMm = lengths[lengths.length - 1];
  const joins = input.joins ?? true;
  if (input.system === "pro") {
    const r = estimatePro({ openings: input.openings, kind: input.kind, height: input.height, wall: input.wall, kerf: input.kerf, lengths, joins, supports: input.supports, edges: input.edges, supportMm: input.supportMm });
    return {
      system: "pro", stockMm, lengths, purchase: r.purchase, purchasedMm: r.purchasedMm, openings: r.openings, bars: r.bars, demandMm: r.demandMm, scrapMm: r.scrapMm,
      wastePct: pct(r.purchasedMm, r.demandMm), joints: r.joints, leftoversMm: r.leftoversMm, uValue: PRO_U[input.kind][input.height],
      bom: r.bom, pieces: pieceRows(r.pieces), patterns: r.patterns, screwLength: r.screwLength, supports: r.supports, supportCount: r.supportCount, supportMm: r.supportMm, edges: r.edges,
      minJointPartMm: MIN_JOINT_PART_MM, ...(r.wholeOnly ? { wholeOnly: summary(r.wholeOnly) } : {}),
    };
  }
  const chosen = input.corner ?? "auto";
  const m = estimateMFrame({ openings: input.openings, width: input.width, gap: input.gap, kerf: input.kerf, lengths, joins, corner: chosen });
  const r = m.best;
  const byLayout = { [r.strategy]: summary(r), [m.other.strategy]: summary(m.other) } as Record<CornerStrategy, CutSummary>;
  return {
    system: "mframe", stockMm, lengths, purchase: r.purchase, purchasedMm: r.purchasedMm, openings: m.openings, bars: r.bars, demandMm: r.demandMm, scrapMm: r.scrapMm,
    wastePct: pct(r.purchasedMm, r.demandMm), joints: r.joints, leftoversMm: r.leftoversMm, uValue: MFRAME_U[input.width],
    bom: r.bom, pieces: pieceRows(r.pieces), patterns: r.patterns,
    strategy: { best: r.strategy, recommended: m.recommended, otherBars: m.other.bars, chosen, layouts: byLayout },
    minJointPartMm: MIN_JOINT_PART_MM, ...(r.wholeOnly ? { wholeOnly: summary(r.wholeOnly) } : {}),
  };
}
