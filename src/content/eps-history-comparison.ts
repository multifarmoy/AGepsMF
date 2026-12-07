/** Illustrative solid-polymer values from the supplied interactiveEPS reference, not insulation-board declarations. */
export const POLYMER_METRICS = {
  density: { unit: 'g/cm³', decimals: 2, values: [1.05, 1.40, 1.18] },
  tg: { unit: '°C', decimals: 0, values: [100, 82, 105] },
  tensile: { unit: 'MPa', decimals: 0, values: [45, 52, 70] },
  refractive: { unit: 'nD', decimals: 2, values: [1.59, 1.54, 1.49] },
} as const;
export type PolymerMetric = keyof typeof POLYMER_METRICS;
