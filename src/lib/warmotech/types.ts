// Client-safe Warmotech shapes and published catalogue values (datasheets).
// The estimating rules themselves live only on the server (engine.server.ts).

export const STOCK_MM = 2750; // standard profile length, both systems (datasheets)
/** Lengths Warmotech sells per system: PRO/PRO+ datasheet "1215 / 2370 / 2750 mm"; M FRAME "2750 mm, sold per piece". */
export const STOCK_OPTIONS: Record<"pro" | "mframe", number[]> = { pro: [1215, 2370, 2750], mframe: [2750] };
/** Bounds for a special-order length typed by the user (to be confirmed with sales). */
export const CUSTOM_STOCK_MIN = 600;
export const CUSTOM_STOCK_MAX = 6000;
export const MAX_STOCK_LENGTHS = 4;
export const MFRAME_DEFAULT_GAP_MM = 15;
/** Workshop default; both Optimators let the user change it (0–10 mm). */
export const DEFAULT_SAW_KERF_MM = 4;
export const MAX_OPENING_ROWS = 2000;
export const MAX_UNITS = 20000;
/** Estplast rule: no part of a joined profile is shorter than this (also the smallest reusable offcut). */
export const MIN_JOINT_PART_MM = 300;
/** PRO/PRO+ §8: supports are cut from the profile in 150 mm pieces. */
export const PRO_SUPPORT_MM = 150;
/** Longest support the Optimator cuts (taller levelling supports, e.g. bottom-only installs). */
export const PRO_SUPPORT_MAX_MM = 600;
/** PRO/PRO+ §11 drawings: one support under each end of the window frame (plus one per mullion, not known here). */
export const PRO_SUPPORTS_PER_OPENING = 2;

export type System = "mframe" | "pro";
export type Opening = { label: string; width: number; height: number; qty: number };
export type CornerStrategy = "horizontal_sill" | "vertical_jamb";
export type MFrameWidth = 150 | 200 | 280;
export type ProKind = "pro" | "pro_plus";
export type ProHeight = 70 | 80 | 90 | 100;
export type WallType = "concrete" | "ceramic" | "silicate" | "ceramsite" | "aerated";
/** PRO/PRO+ profiles around the window: full frame, or only a bottom levelling beam on supports. */
export type ProEdges = "frame" | "bottom";
export type Role = "bottom" | "top" | "left" | "right" | "support";

export const MFRAME_U: Record<MFrameWidth, number> = { 150: 0.59, 200: 0.44, 280: 0.32 };
export const PRO_U: Record<ProKind, Record<ProHeight, number>> = {
  pro: { 70: 0.88, 80: 0.8, 90: 0.73, 100: 0.68 },
  pro_plus: { 70: 0.76, 80: 0.7, 90: 0.65, 100: 0.61 },
};

/** One BOM line. `qty` null means the documents give no count — the UI shows the note instead. */
export type BomLine = { id: string; qty: number | null; unit: "pcs" | "bar" | "pack" | "box"; spec?: string };

export type WarmotechInput = {
  system: System;
  openings: Opening[];
  kind?: ProKind;
  height?: ProHeight;
  wall?: WallType;
  width?: MFrameWidth;
  gap?: number;
  /** Saw blade width in mm lost at every cut (0 = not counted). */
  kerf?: number;
  /** Profile lengths (mm) the buyer can take; the optimator picks the mix with the least profile bought. Default: all lengths sold for the system. */
  lengths?: number[];
  /** Join offcuts into longer pieces (each part ≥ MIN_JOINT_PART_MM) when that buys less profile. Default true. */
  joins?: boolean;
  /** M FRAME corner layout; "auto" picks the one that buys less profile. */
  corner?: "auto" | CornerStrategy;
  /** PRO/PRO+: cut supports under the bottom profile. Default: only where the manual makes them mandatory. */
  supports?: boolean;
  /** PRO/PRO+: "bottom" = only the bottom profile (levelling beam) on vertical supports; default "frame". */
  edges?: ProEdges;
  /** PRO/PRO+: support length, mm (150–600, default 150). */
  supportMm?: number;
};

/** One cut piece type: `qty` identical pieces for one opening label. */
export type PieceRow = { label: string; role: Role; length: number; qty: number };
/** A segment on a bar; `joined` marks part of a longer piece made from two lengths. */
export type BarCut = { label: string; role: Role; length: number; joined?: boolean };
/** Identical bars are grouped: cut `count` bars like this. */
export type BarPattern = { count: number; stock: number; cuts: BarCut[]; rest: number; restKind: "offcut" | "scrap" | "none" };
/** How many bars of each length to buy, longest first. */
export type Purchase = { length: number; count: number };
/** One way of ordering: the lengths allowed and what it buys. */
export type PurchaseOption = { lengths: number[]; purchase: Purchase[]; bars: number; purchasedMm: number; wastePct: number; joints: number };
/** What one way of cutting buys (corner layouts, whole pieces only). */
export type CutSummary = { purchase: Purchase[]; bars: number; purchasedMm: number; wastePct: number; joints: number };

export type WarmotechResult = {
  system: System;
  /** Longest length in use (the scale of the cutting plan drawing). */
  stockMm: number;
  /** Lengths the calculation was allowed to use. */
  lengths: number[];
  purchase: Purchase[];
  purchasedMm: number;
  openings: number;
  bars: number;
  demandMm: number;
  scrapMm: number;
  wastePct: number;
  joints: number;
  leftoversMm: number[];
  uValue: number;
  bom: BomLine[];
  pieces: PieceRow[];
  patterns: BarPattern[];
  /** M FRAME only: the corner layout used (`best`), the one that buys less (`recommended`) and both outcomes. */
  strategy?: { best: CornerStrategy; recommended: CornerStrategy; otherBars: number; chosen: "auto" | CornerStrategy; layouts: Record<CornerStrategy, CutSummary> };
  /** When joining offcuts was used because it buys less: the same windows cut from whole pieces only. */
  wholeOnly?: CutSummary;
  /** Shortest part allowed in a joined piece (mm). */
  minJointPartMm: number;
  screwLength?: number;
  /** PRO/PRO+: supports are mandatory on this wall (§8). */
  supports?: boolean;
  /** PRO/PRO+: number of 150 mm supports cut into the plan (0 when not included). */
  supportCount?: number;
  /** PRO/PRO+: length of each support, mm. */
  supportMm?: number;
  /** PRO/PRO+: which edges get profile. */
  edges?: ProEdges;
  /** Systems sold in several lengths: the lowest-waste mix of every length sold vs. only the longest length. */
  options?: { mix: PurchaseOption; single: PurchaseOption };
};
