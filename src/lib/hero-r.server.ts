// R/U table for the /avaleht-v2 thickness slider. Insulation layer only, with standard surface resistances.
const PRODUCTS = { "eps-60-fassaad": { name: "EPS 60 Fassaad", lambda: 0.039 }, "eps-60-silver-fassaad": { name: "EPS 60 Silver Fassaad", lambda: 0.032 } } as const;
const RSI_RSE = 0.13 + 0.04;
export function buildRTable() {
  const thicknesses = [25, 50, 100, 150, 200];
  return Object.entries(PRODUCTS).map(([slug, p]) => ({
    slug, name: p.name, lambda: p.lambda,
    rows: thicknesses.map((d) => { const r = d / 1000 / p.lambda; return { d, r: Math.round(r * 100) / 100, u: Math.round((1 / (RSI_RSE + r)) * 1000) / 1000 }; }),
  }));
}
