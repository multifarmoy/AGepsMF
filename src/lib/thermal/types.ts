import type { BaseWallId } from "./display";

export type CompareInput = {
  inside: number; outside: number; // °C
  length: number; width: number; height: number; // m, simple box house
  boards: { slug: string; mm: number }[];
  referenceU?: number;
  /** Surface being insulated; when given, the result adds the benchmark board for it. */
  zone?: "wall" | "plinth";
};
export type ThermalFigures = { U: number; Tsi: number; w: number; kw: number; d30: number; m4: number };
export type BoardFigures = ThermalFigures & { slug: string; mm: number };
export type CompareResult = { area: number; rows: BoardFigures[]; reference: ThermalFigures; benchmark?: BoardFigures };

export type WallInput = { inside: number; outside: number; baseId: BaseWallId; panels: { slug: string | null; mm: number }[] };
export type WallResult = { U: number; Tsi: number; T1: number; Tse: number; q: number; base: number; ins: number };
