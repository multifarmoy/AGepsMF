import { describe, expect, it } from 'vitest';
import { POLYMER_METRICS } from './eps-history-comparison';
describe('supplied solid-polymer comparison, ordered GPPS / PVC / PMMA', () => {
  it('preserves densities in g/cm³', () => expect(POLYMER_METRICS.density.values).toEqual([1.05, 1.40, 1.18]));
  it('preserves glass-transition temperatures in °C', () => expect(POLYMER_METRICS.tg.values).toEqual([100, 82, 105]));
  it('preserves tensile strengths in MPa', () => expect(POLYMER_METRICS.tensile.values).toEqual([45, 52, 70]));
  it('preserves refractive indices', () => expect(POLYMER_METRICS.refractive.values).toEqual([1.59, 1.54, 1.49]));
});
