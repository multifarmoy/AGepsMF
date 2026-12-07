// Source-backed Finnfoam XPS range (finnfoam.ee, read 2026-10-26). Unknown values stay null.
export type XpsProduct = {
  slug: string; name: string; edge: string; use: string;
  variants: string[]; dimensions: string; thicknesses: string;
  lambdaDeclared: string | null; compressionKPa: number | null; sourceUrl: string;
};
/** Translated edge/use labels, keyed by slug. */
export const finnfoamXpsI18n: Record<string, { en: { edge: string; use: string }; ru: { edge: string; use: string }; lv: { edge: string; use: string } }> = {
  "sirge-servaga": { en: { edge: "Straight edge", use: "Frost barrier, sub-floor, walls, ceilings, inverted roof" }, ru: { edge: "Прямая кромка", use: "Защита от промерзания, основание пола, стены, потолки, инверсионная кровля" }, lv: { edge: "Taisna mala", use: "Aizsardzība pret salu, grīdas pamatne, sienas, griesti, inversais jumts" } },
  "poolsulundiga": { en: { edge: "Half-lap edge", use: "Floor on soil, terrace, inverted and green roof" }, ru: { edge: "Четверть", use: "Пол по грунту, терраса, инверсионная и зелёная кровля" }, lv: { edge: "Pusspunde", use: "Grīda uz grunts, terase, inversais un zaļais jumts" } },
  "sulundiga-fk": { en: { edge: "Tongue and groove", use: "Insulating walls and ceilings" }, ru: { edge: "Шпунт", use: "Утепление стен и потолков" }, lv: { edge: "Spunde", use: "Sienu un griestu siltināšana" } },
  "soonestatud-plaat-ura": { en: { edge: "Grooved", use: "Roof and basement wall" }, ru: { edge: "С канавками", use: "Кровля и стена подвала" }, lv: { edge: "Rievota", use: "Jumts un pagraba siena" } },
  "keldrisein": { en: { edge: "Tongue and groove, grooves", use: "Plinth and basement wall" }, ru: { edge: "Шпунт, канавки", use: "Цоколь и стена подвала" }, lv: { edge: "Spunde, rievas", use: "Cokols un pagraba siena" } },
  "seina-ja-laeplaadid": { en: { edge: "Between joists", use: "Walls and ceilings, 600 mm joist spacing" }, ru: { edge: "Между балками", use: "Стены и потолки, шаг балок 600 мм" }, lv: { edge: "Starp sijām", use: "Sienas un griesti, siju solis 600 mm" } },
  "l-plokk-lbs-plaatvundamendile": { en: { edge: "L-profile", use: "Slab foundation without thermal bridges" }, ru: { edge: "L-профиль", use: "Плитный фундамент без мостиков холода" }, lv: { edge: "L profils", use: "Plātņu pamats bez termiskajiem tiltiem" } },
  "vundamendivormid": { en: { edge: "Formwork", use: "Insulated foundation" }, ru: { edge: "Опалубка", use: "Утеплённый фундамент" }, lv: { edge: "Veidņi", use: "Siltināti pamati" } },
};

const base = "https://finnfoam.ee/tooted/finnfoam-soojustusplaadid/";
export const finnfoamXps: XpsProduct[] = [
  { slug: "sirge-servaga", name: "Finnfoam FI", edge: "Sirge serv", use: "Külmatõke, aluspõrand, seinad, laed, pööratud katus", variants: ["FI-300", "FI-400", "FI-500", "FI-700"], dimensions: "2500 × 600", thicknesses: "20–300 mm (sõltub klassist)", lambdaDeclared: "0,034–0,038", compressionKPa: null, sourceUrl: base + "sirge-servaga/" },
  { slug: "poolsulundiga", name: "Finnfoam FL", edge: "Poolsulund", use: "Pinnasel aluspõrand, terrass, pööratud ja rohekatus", variants: ["FL-200", "FL-300", "FL-400"], dimensions: "2485 × 585 (kasulik)", thicknesses: "50–300 mm", lambdaDeclared: null, compressionKPa: null, sourceUrl: base + "poolsulundiga/" },
  { slug: "sulundiga-fk", name: "Finnfoam FK", edge: "Sulund", use: "Seinte ja lagede soojustus", variants: ["FK-300"], dimensions: "2600 × 600", thicknesses: "30 mm", lambdaDeclared: "0,034–0,038", compressionKPa: 250, sourceUrl: base + "sulundiga-fk/" },
  { slug: "soonestatud-plaat-ura", name: "Finnfoam FI-400 URA", edge: "Soonestatud", use: "Katus ja keldrisein", variants: ["FI-400 URA"], dimensions: "2500 × 600", thicknesses: "50–100, 220 mm", lambdaDeclared: "0,035–0,038", compressionKPa: null, sourceUrl: base + "soonestatud-plaat-ura/" },
  { slug: "keldrisein", name: "Finnfoam CW-300", edge: "Sulund, sooned", use: "Sokkel ja keldrisein", variants: ["CW-300"], dimensions: "2500 × 600", thicknesses: "100 mm", lambdaDeclared: "0,037", compressionKPa: 250, sourceUrl: base + "keldrisein/" },
  { slug: "seina-ja-laeplaadid", name: "Finnfoam K600", edge: "Talade vahele", use: "Seinad ja laed, talasamm 600 mm", variants: ["FL-K600", "FI-K600"], dimensions: "2600 × 600", thicknesses: "140–370 mm", lambdaDeclared: "0,035", compressionKPa: 250, sourceUrl: base + "seina-ja-laeplaadid/" },
  { slug: "l-plokk-lbs-plaatvundamendile", name: "Finnfoam L-plokk LBS", edge: "L-profiil", use: "Külmasildadeta plaatvundament", variants: ["LB300", "LS300"], dimensions: "Vt tootelehte", thicknesses: "100 mm (LB300)", lambdaDeclared: null, compressionKPa: null, sourceUrl: base + "l-plokk-lbs-plaatvundamendile/" },
  { slug: "vundamendivormid", name: "Finnfoam vundamendivormid", edge: "Vorm", use: "Soojustatud vundament", variants: ["F-400"], dimensions: "Vt tootelehte", thicknesses: "Vt tootelehte", lambdaDeclared: null, compressionKPa: null, sourceUrl: base + "vundamendivormid/" },
];
