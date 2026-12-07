// Shapes of the calculator's server answers plus a small hook. The formulas themselves live in
// *.server.ts siblings and reach the page only through the host's `Calculator` callbacks.
import { useEffect, useRef, useState } from "react";
import type { Layer, PartId } from "./data";

export type Geometry = {
  grossArea: number; // m²
  windowCount: number;
  windowW: number; // m
  windowH: number; // m
  balconies: number;
  recessDepth: number; // m
  floorHeight: number; // m
  perimeter: number; // m, for Finnfoam plinth / frost strip
  openingArea?: number; // known aggregate window/door area, overrides count × dimensions
};

export type Status = "ok" | "close" | "fail";

export type Quantities = {
  area: number;
  insulationM3: number;
  packs: number;
  sheets: number | null; // Estplast boards (1000 × 1200) incl. waste
  trucks: number;
  truckPct: number;
  warmotechM: number;
  frostXpsM2: number;
  byMaterial: { materialId: string; mm: number; m3: number; sheets: number | null }[];
};

export type LayersInput = { part: PartId; layers: Layer[]; geometry: Geometry; targetU: number };
export type LayersResult = {
  u: number;
  status: Status;
  layerR: number[];
  quantities: Quantities;
  /** Thickness of the first insulation layer that reaches targetU (production steps), null without insulation. */
  requiredMm: number | null;
  assumptions: Record<string, number>;
};

export type EnvelopeSurface = { area: number; beforeU: number; afterU: number; temperatureFactor?: number };
export type RenovationResult = { area: number; beforeU: number; afterU: number; beforeKw: number; afterKw: number; savedKw: number; savedPercent: number };
export type RenovationInput = {
  /** Existing opaque wall that gets external EPS; the server works out its new U. */
  wall: { area: number; beforeU: number; materialId: string; mm: number };
  others: EnvelopeSurface[];
  indoor: number;
  winter: number;
};
export type RenovationOutput = { afterWallU: number; estimate: RenovationResult };

/** Same wall and target, several boards: each gets the thickness that reaches targetU. */
export type BoardsInput = { layers: Layer[]; geometry: Geometry; targetU: number; boards: string[]; indoor: number; winter: number };
export type BoardOption = { materialId: string; mm: number; u: number; meetsTarget: boolean; m3: number; packs: number; sheets: number | null; trucks: number; afterKw: number; savedPercent: number };
export type BoardsResult = { area: number; beforeU: number; beforeKw: number; rows: BoardOption[] };

/** Supplied by the host: the site's server functions, or the public API in the standalone app. */
export type Calculator = {
  layers: (input: LayersInput) => Promise<LayersResult>;
  renovation: (input: RenovationInput) => Promise<RenovationOutput>;
  /** Optional: board-by-board comparison for the same house (hidden when the host does not supply it). */
  boards?: (input: BoardsInput) => Promise<BoardsResult>;
};

/** Calls `fn` shortly after `input` stops changing; keeps the last answer while a new one is on its way. */
export function useRemote<I, O>(fn: ((input: I) => Promise<O>) | undefined, input: I | null, delay = 200) {
  const key = input === null ? "" : JSON.stringify(input);
  const [state, setState] = useState<{ key: string; data: O | null; error: boolean }>({ key: "", data: null, error: false });
  const seq = useRef(0);
  const fnRef = useRef(fn);
  useEffect(() => { fnRef.current = fn; }, [fn]);
  const hasData = state.data !== null;
  useEffect(() => {
    if (!key || !fnRef.current) return;
    const id = ++seq.current;
    const t = setTimeout(() => {
      fnRef.current?.(JSON.parse(key) as I).then(
        (data) => { if (id === seq.current) setState({ key, data, error: false }); },
        () => { if (id === seq.current) setState((s) => ({ ...s, error: true })); },
      );
    }, hasData ? delay : 0);
    return () => clearTimeout(t);
  }, [key, delay, hasData]);
  return { data: state.data, fresh: key !== "" && state.key === key, error: state.error };
}
