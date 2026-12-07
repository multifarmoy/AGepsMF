/** Polygon coordinates in metre-based EPSG:3301. Never use an address bounding box as a footprint. */
export function polygonMetrics(ring: number[][]) {
  if (ring.length < 3) return { area: 0, perimeter: 0 };
  let twiceArea = 0;
  let perimeter = 0;
  const origin = ring[0];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    twiceArea += (a[0] - origin[0]) * (b[1] - origin[1]) - (b[0] - origin[0]) * (a[1] - origin[1]);
    perimeter += Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  return { area: Math.abs(twiceArea) / 2, perimeter };
}

/** Four walls of a rectangular house (m², gables excluded), as the simple view asks for it. */
export function facadeArea(length: number, width: number, height: number) {
  return Math.round(2 * (length + width) * height * 10) / 10;
}

/** Window and door area when the visitor gives their share of the facade (%), rounded to 0.01 m². */
export function windowShareArea(grossArea: number, pct: number) {
  return Math.round(grossArea * pct) / 100;
}

/** No entered opening area: use the detailed calculator's facade share. Explicit zero is retained. */
export function buildingOpeningArea(grossArea: number, enteredArea: number | null) {
  return enteredArea ?? windowShareArea(grossArea, 12);
}

export type WallSegment = { id: string; label: string; length: number; included: boolean };

/** Four independently selectable faces; lengths remain editable for non-rectangular four-wall buildings. */
export function rectangularWalls(length: number, width: number): WallSegment[] {
  return [
    { id: "front", label: "Esisein", length, included: true },
    { id: "back", label: "Tagasein", length, included: true },
    { id: "left", label: "Vasak külg", length: width, included: true },
    { id: "right", label: "Parem külg", length: width, included: true },
  ];
}

/** Only the selected wall faces are insulated; the rest of the envelope stays unchanged in a staged renovation. */
export function selectedWallLength(walls: WallSegment[]) {
  return walls.reduce((sum, wall) => sum + (wall.included && Number.isFinite(wall.length) ? Math.max(0, wall.length) : 0), 0);
}

/** Equivalent rectangle (same perimeter and area) for a registry footprint; for L/T shapes the sides are approximate. */
export function rectangleSides(perimeter: number, area: number): { length: number; width: number } | null {
  const half = perimeter / 2;
  const disc = half * half - 4 * area;
  if (!(perimeter > 0) || !(area > 0)) return null;
  // Footprints more complex than a rectangle have no real solution: fall back to a square of the same perimeter.
  const root = disc > 0 ? Math.sqrt(disc) : 0;
  const r1 = (v: number) => Math.round(v * 10) / 10;
  return { length: r1((half + root) / 2), width: r1((half - root) / 2) };
}
