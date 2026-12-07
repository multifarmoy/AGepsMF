// Source-backed Finnfoam FF-PIR range, values exactly as in src/content/data/finnfoam.md (finnfoam.ee, read 2026-10-28).
// Unknown or undeclared values stay null and render as "–".
export type PirFacing = "alu" | "sauna" | "bitumen" | "gypsum" | "plastic" | "fire";
export type PirProduct = {
  id: string; name: string; facing: PirFacing;
  lambdaD: string; compressionKPa: string | null; fireClass: string | null;
  length: number; width: number; thicknesses: string;
  sourceUrl: string; dopUrl: string | null; sheetUrl: string | null;
};

const SRC = "https://finnfoam.ee/tooted/ff-pir/";
const DOP = "https://finnfoam.ee/wp-content/uploads/";
const AL_DOP = DOP + "2026/01/Finnfoam_2024_ee_FF-PIR-AL_140-FF-2024-12-31.pdf";
const AL_SHEET = "https://finnfoam.fi/wp-content/uploads/2023/01/FF-PIR_esite_2017_WEB_RES.pdf";

export const finnfoamPir: PirProduct[] = [
  { id: "ff-pir-alk", name: "FF-PIR ALK", facing: "alu", lambdaD: "0,022", compressionKPa: "> 100", fireClass: "E", length: 2400, width: 600, thicknesses: "30–240", sourceUrl: SRC + "alumiiniuminaadiga/", dopUrl: AL_DOP, sheetUrl: AL_SHEET },
  { id: "ff-pir-ali", name: "FF-PIR ALI", facing: "alu", lambdaD: "0,022", compressionKPa: "> 100", fireClass: "E", length: 2400, width: 600, thicknesses: "20–240", sourceUrl: SRC + "alumiiniuminaadiga/", dopUrl: AL_DOP, sheetUrl: AL_SHEET },
  { id: "ff-pir-40-als", name: "FF-PIR 40 ALS", facing: "alu", lambdaD: "0,022", compressionKPa: "> 100", fireClass: "E", length: 2600, width: 600, thicknesses: "40", sourceUrl: SRC + "alumiiniuminaadiga/", dopUrl: AL_DOP, sheetUrl: AL_SHEET },
  { id: "ff-pir-k600", name: "FF-PIR K600", facing: "alu", lambdaD: "0,022", compressionKPa: "> 100", fireClass: "E", length: 2600, width: 520, thicknesses: "98, 148", sourceUrl: SRC + "alumiiniuminaadiga/", dopUrl: AL_DOP, sheetUrl: AL_SHEET },
  { id: "ff-pir-k900", name: "FF-PIR K900", facing: "alu", lambdaD: "0,022", compressionKPa: "> 100", fireClass: "E", length: 820, width: 600, thicknesses: "98, 148", sourceUrl: SRC + "alumiiniuminaadiga/", dopUrl: AL_DOP, sheetUrl: AL_SHEET },
  { id: "ff-pir-sauna", name: "FF-PIR SAUNA", facing: "sauna", lambdaD: "0,022", compressionKPa: "> 100", fireClass: "E", length: 1200, width: 600, thicknesses: "30", sourceUrl: SRC + "alumiiniumlaminaadiga-sauna/", dopUrl: DOP + "2026/01/Finnfoam_2024_ee_FF-PIR-SAUNA_144-FF-2024-04-30.pdf", sheetUrl: null },
  { id: "ff-pir-bi", name: "FF-PIR", facing: "bitumen", lambdaD: "0,025–0,027", compressionKPa: "> 120", fireClass: null, length: 2400, width: 590, thicknesses: "50–150", sourceUrl: SRC + "bituumenlaminaatpinnaga/", dopUrl: DOP + "2026/01/Finnfoam_2024_ee_FF-PIR-BI_202-FF-2024-01-17.pdf", sheetUrl: null },
  { id: "ff-pir-gyl", name: "FF-PIR GYL", facing: "gypsum", lambdaD: "0,022", compressionKPa: null, fireClass: "B-s1, d0", length: 2600, width: 600, thicknesses: "30, 40, 70", sourceUrl: SRC + "kipspinnaga/", dopUrl: DOP + "2024/05/Finnfoam_2024_fi_FF-PIR-GYL_146-FF-2034-04-30.pdf", sheetUrl: "https://finnfoam.fi/wp-content/uploads/2024/01/Tootekaart-FF-PIR-GYL.pdf" },
  { id: "ff-pir-pl", name: "FF-PIR PLK/PLI", facing: "plastic", lambdaD: "0,022", compressionKPa: "> 100", fireClass: null, length: 2400, width: 600, thicknesses: "30–240", sourceUrl: SRC + "plastkattega/", dopUrl: DOP + "2026/01/Finnfoam_2024_ee_FF-PIR-PL_145-FF-2024-12-31.pdf", sheetUrl: null },
  { id: "ff-pir-fr", name: "FF-PIR FR", facing: "fire", lambdaD: "0,025–0,027", compressionKPa: "> 100", fireClass: "B-s1, d0", length: 2400, width: 590, thicknesses: "50–240", sourceUrl: SRC + "tuletokkeplaadid/", dopUrl: DOP + "2026/01/Finnfoam_2024_ee_FF-PIR-FR_200-FF-2024-01-17.pdf", sheetUrl: null },
];

export const PIR_FACING: Record<PirFacing, { et: string; en: string; ru: string; lv: string }> = {
  alu: { et: "Alumiiniumlaminaadiga", en: "Aluminium-foil faced", ru: "С алюминиевым ламинатом", lv: "Ar alumīnija laminātu" },
  sauna: { et: "Alumiiniumlaminaadiga, saunale", en: "Aluminium-foil faced, for saunas", ru: "С алюминиевым ламинатом, для сауны", lv: "Ar alumīnija laminātu, pirtīm" },
  bitumen: { et: "Bituumenlaminaatpinnaga", en: "Bitumen-laminate faced", ru: "С битумным ламинатом", lv: "Ar bitumena laminātu" },
  gypsum: { et: "Kipspinnaga", en: "Gypsum-faced", ru: "С гипсовой облицовкой", lv: "Ar ģipša virsmu" },
  plastic: { et: "Plastlaminaadiga", en: "Plastic-laminate faced", ru: "С пластиковым ламинатом", lv: "Ar plastmasas laminātu" },
  fire: { et: "Tuletõkkeplaat", en: "Fire-protection board", ru: "Огнезащитная плита", lv: "Ugunsdrošā plātne" },
};
