// Steady-state wall physics (EN ISO 6946). Server-only: pages get results, never these formulas.
export const RSI = 0.13; // m²K/W, inside, horizontal heat flow
export const RSE = 0.04; // m²K/W, outside
export const HOURS = { d1: 24, d30: 720, m4: 2880 } as const;
export type Layer = { mm: number; lambda: number };
export const totalR = (layers: Layer[]) => RSI + RSE + layers.reduce((s, l) => s + l.mm / 1000 / l.lambda, 0);
export const uValue = (layers: Layer[]) => 1 / totalR(layers);
export const surfaceTempInside = (U: number, ti: number, te: number) => ti - U * RSI * (ti - te);
export const wallArea = (L: number, W: number, H: number) => 2 * (L + W) * H;
export const heatLossW = (U: number, area: number, ti: number, te: number) => U * area * (ti - te);
export const energyKWh = (W: number, p: keyof typeof HOURS) => (W / 1000) * HOURS[p];
/** Interface temperatures inside → outside: [Tsi, after layer 1, …, Tse]. */
export function profile(layers: Layer[], ti: number, te: number) {
  const q = uValue(layers) * (ti - te);
  const t = [ti - q * RSI];
  for (const l of layers) t.push(t[t.length - 1] - (q * l.mm) / 1000 / l.lambda);
  return t;
}
/** Heating power needed to hold the inside temperature against this wall, in kW. */
export const heatingKW = (U: number, area: number, ti: number, te: number) => heatLossW(U, area, ti, te) / 1000;
/** Mean of Nord Pool prices given in €/MWh, returned in €/kWh (no VAT, no network fees). */
export const averageEurPerKWh = (pricesEurMWh: number[]) =>
  pricesEurMWh.length ? pricesEurMWh.reduce((s, v) => s + v, 0) / pricesEurMWh.length / 1000 : null;
