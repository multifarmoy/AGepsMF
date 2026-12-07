// Material library, presets and logistics constants.
// Every value marked verify must be replaced with DoP / price-list data before going live.

export type PartId = "wall" | "roof" | "floor" | "foundation";

export type Material = {
  id: string;
  name: string;
  lambda: number; // W/mK
  insulation: boolean; // counted in volume / packs
  sheetM2?: number; // declared board face area per board (m²); unknown stays undefined
  sheetMm?: string; // board size as printed, e.g. "1000 × 1200"
  /** Declared packaging per thickness (mm → boards and m² per pack), from src/content/data/estplast-eps.md. */
  packs?: Record<number, { boards: number; m2: number }>;
  packM3?: number; // declared m³ per pack, used for thicknesses the table does not list
  brand?: "Estplast" | "Finnfoam";
  verify?: boolean;
  sourceUrl?: string;
  declarationDate?: string;
};

export const MATERIALS: Material[] = [
  { id: "eps60", name: "EPS 60 Fassaad", lambda: 0.039, insulation: true, sheetM2: 0.6, sheetMm: "600 × 1000", packM3: 0.72, packs: { 50: { boards: 24, m2: 14.4 }, 100: { boards: 12, m2: 7.2 }, 150: { boards: 8, m2: 4.8 }, 200: { boards: 6, m2: 3.6 } }, brand: "Estplast", sourceUrl: "/products/eps-60-fassaad", declarationDate: "2024-04-05" },
  { id: "eps80", name: "EPS 80", lambda: 0.038, insulation: true, sheetM2: 1.2, sheetMm: "1000 × 1200", packM3: 0.72, packs: { 25: { boards: 24, m2: 28.8 }, 50: { boards: 12, m2: 14.4 }, 100: { boards: 6, m2: 7.2 }, 150: { boards: 4, m2: 4.8 } }, brand: "Estplast", sourceUrl: "/products/eps-80", declarationDate: "2023-09-12" },
  { id: "eps100", name: "EPS 100", lambda: 0.037, insulation: true, sheetM2: 1.2, sheetMm: "1000 × 1200", packM3: 0.72, packs: { 25: { boards: 24, m2: 28.8 }, 50: { boards: 12, m2: 14.4 }, 100: { boards: 6, m2: 7.2 }, 150: { boards: 4, m2: 4.8 } }, brand: "Estplast", sourceUrl: "/products/eps-100", declarationDate: "2023-09-12" },
  { id: "eps120", name: "EPS 120 Perimeeter Pluss", lambda: 0.035, insulation: true, sheetM2: 1.2, sheetMm: "1015 × 1215", packM3: 0.6, packs: { 50: { boards: 10, m2: 12 }, 100: { boards: 5, m2: 6 }, 150: { boards: 3, m2: 3.6 } }, brand: "Estplast", sourceUrl: "/products/eps-120-perimeeter-pluss", declarationDate: "2023-09-12" },
  { id: "eps150", name: "EPS 150 Perimeeter Pluss", lambda: 0.034, insulation: true, sheetM2: 1.2, sheetMm: "1015 × 1215", packM3: 0.6, packs: { 50: { boards: 10, m2: 12 }, 100: { boards: 5, m2: 6 }, 150: { boards: 3, m2: 3.6 } }, brand: "Estplast", sourceUrl: "/products/eps-150-perimeeter-pluss", declarationDate: "2023-09-12" },
  { id: "eps200", name: "EPS 200 Perimeeter Pluss", lambda: 0.033, insulation: true, sheetM2: 1.2, sheetMm: "1015 × 1215", packM3: 0.6, packs: { 50: { boards: 10, m2: 12 }, 100: { boards: 5, m2: 6 }, 150: { boards: 3, m2: 3.6 } }, brand: "Estplast", sourceUrl: "/products/eps-200-perimeeter-pluss", declarationDate: "2023-09-12" },
  { id: "epsSilver", name: "EPS 60 Silver", lambda: 0.032, insulation: true, sheetM2: 1.2, sheetMm: "1000 × 1200", packM3: 0.72, packs: { 50: { boards: 12, m2: 14.4 }, 100: { boards: 6, m2: 7.2 }, 150: { boards: 4, m2: 4.8 } }, brand: "Estplast", sourceUrl: "/products/eps-60-silver", declarationDate: "2023-09-12" },
  { id: "eps60Block", name: "EPS 60", lambda: 0.039, insulation: true, sheetM2: 1.2, sheetMm: "1000 × 1200", packM3: 0.72, packs: { 25: { boards: 24, m2: 28.8 }, 50: { boards: 12, m2: 14.4 }, 100: { boards: 6, m2: 7.2 }, 150: { boards: 4, m2: 4.8 } }, brand: "Estplast", sourceUrl: "/products/eps-60" },
  { id: "epsSilverFassaad", name: "EPS 60 Silver Fassaad", lambda: 0.032, insulation: true, sheetM2: 0.6, sheetMm: "600 × 1000", packM3: 0.72, packs: { 50: { boards: 24, m2: 14.4 }, 100: { boards: 12, m2: 7.2 }, 150: { boards: 8, m2: 4.8 }, 200: { boards: 6, m2: 3.6 } }, brand: "Estplast", sourceUrl: "/products/eps-60-silver-fassaad" },
  { id: "eps100Silver", name: "EPS 100 Silver", lambda: 0.031, insulation: true, sheetM2: 1.2, sheetMm: "1000 × 1200", packM3: 0.72, packs: { 25: { boards: 24, m2: 28.8 }, 50: { boards: 12, m2: 14.4 }, 100: { boards: 6, m2: 7.2 }, 150: { boards: 4, m2: 4.8 } }, brand: "Estplast", sourceUrl: "/products/eps-100-silver" },
  { id: "eps250", name: "EPS 250 Perimeeter Pluss", lambda: 0.032, insulation: true, sheetM2: 1.2, sheetMm: "1015 × 1215", packM3: 0.6, packs: { 50: { boards: 10, m2: 12 }, 100: { boards: 5, m2: 6 }, 150: { boards: 3, m2: 3.6 } }, brand: "Estplast", sourceUrl: "/products/eps-250-perimeeter-pluss" },
  { id: "xps", name: "Finnfoam XPS", lambda: 0.033, insulation: true, brand: "Finnfoam", verify: true },
  { id: "pir", name: "Finnfoam FF-PIR", lambda: 0.022, insulation: true, brand: "Finnfoam", verify: true },
  { id: "concrete", name: "Betoon", lambda: 2.0, insulation: false },
  // Poorbetoon λ 0,12: "Fassaadide hingamise arvutus", tabel 1 (Kasulikku).
  { id: "block", name: "Gaasbetoonplokk (poorbetoon)", lambda: 0.12, insulation: false },
  { id: "brick", name: "Kivi (tellis, silikaat)", lambda: 0.6, insulation: false },
  { id: "wool", name: "Mineraalvill", lambda: 0.035, insulation: false },
  { id: "timber", name: "Puit", lambda: 0.13, insulation: false },
  { id: "render", name: "Krohv", lambda: 0.8, insulation: false },
  { id: "screed", name: "Tasandusbetoon", lambda: 1.4, insulation: false },
];

export const materialById = (id: string) => MATERIALS.find((m) => m.id === id) ?? MATERIALS[0];

// Short names for the layer cross-section, where the full catalogue name will not fit.
const SHORT_NAME: Record<string, string> = {
  eps60: "EPS 60",
  eps80: "EPS 80",
  eps100: "EPS 100",
  eps120: "EPS 120",
  eps150: "EPS 150",
  eps200: "EPS 200",
  epsSilver: "EPS Silver",
  eps60Block: "EPS 60",
  epsSilverFassaad: "EPS Silver",
  eps100Silver: "EPS 100 S",
  eps250: "EPS 250",
  xps: "XPS",
  pir: "PIR",
  concrete: "Betoon",
  block: "Gaasbetoon",
  brick: "Kivi",
  wool: "Vill",
  timber: "Puit",
  render: "Krohv",
  screed: "Tasandus",
};

/** Label shown inside the cross-section bar; falls back to the catalogue name. */
export const shortName = (id: string) => SHORT_NAME[id] ?? materialById(id).name;


// Reference targets W/m²K [verify current Estonian requirement + client's chosen reference]
export const TARGET_U: Record<PartId, number> = {
  wall: 0.17,
  roof: 0.11,
  floor: 0.15,
  foundation: 0.2,
};

export const PART_LABEL: Record<PartId, string> = {
  wall: "Fassaad",
  roof: "Katus",
  floor: "Põrand",
  foundation: "Vundament",
};

export type Layer = { materialId: string; mm: number };

export const PRESETS: Record<PartId, { id: string; name: string; layers: Layer[] }[]> = {
  wall: [
    {
      id: "block",
      name: "Gaasbetoonplokk + EPS Silver 200",
      layers: [
        { materialId: "epsSilver", mm: 200 },
        { materialId: "block", mm: 250 },
      ],
    },
    {
      id: "brick",
      name: "Kivi- või betoonsein + EPS 80 150",
      layers: [
        { materialId: "eps80", mm: 150 },
        { materialId: "brick", mm: 380 },
      ],
    },
    {
      id: "timber",
      name: "Soojustamata puitkarkass + EPS 100",
      layers: [
        { materialId: "eps100", mm: 100 },
        // Simple renovation model: an uninsulated 150 mm timber structure, not
        // a modern wall that already contains 150 mm of mineral wool.
        { materialId: "timber", mm: 150 },
      ],
    },
  ],
  roof: [
    {
      id: "flat-roof",
      name: "Lamekatus 2× EPS 100 150",
      layers: [
        { materialId: "eps100", mm: 150 },
        { materialId: "eps100", mm: 150 },
        { materialId: "concrete", mm: 220 },
      ],
    },
    {
      id: "pir-roof",
      name: "Õhuke katus FF-PIR 200",
      layers: [
        { materialId: "pir", mm: 200 },
        { materialId: "concrete", mm: 220 },
      ],
    },
  ],
  floor: [
    {
      id: "slab",
      name: "Põrand pinnasel EPS 120 200",
      layers: [
        { materialId: "screed", mm: 80 },
        { materialId: "eps120", mm: 200 },
      ],
    },
  ],
  foundation: [
    {
      id: "plinth-eps",
      name: "Sokkel EPS 200 Perimeeter Pluss 150",
      layers: [
        { materialId: "eps200", mm: 150 },
        { materialId: "concrete", mm: 200 },
      ],
    },
    {
      id: "plinth",
      name: "Sokkel XPS 150",
      layers: [
        { materialId: "xps", mm: 150 },
        { materialId: "concrete", mm: 200 },
      ],
    },
  ],
};

export const LOGISTICS = {
  packM3: 0.6, // verify pack sizes per thickness
  minMm: 10,
  maxMm: 350,
  stepMm: 10,
};

export const DISCLAIMER =
  "Hinnanguline arvutus standardi EN ISO 6946 lihtsustatud meetodil. Lõplik lahendus kinnitatakse projekteerijaga.";

export const SALES_EMAIL = "ferenc@estplast.ee";
export const SALES_PHONE = "+372 510 0494";
