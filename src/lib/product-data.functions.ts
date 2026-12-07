export const DATA_BRANDS = {
  "estplast-eps": {
    title: "Estplast EPS — tehnilised andmed",
    desc: "Kõigi Estplast EPS soojustusplaatide tehnilised andmed tootja tootelehtedelt: λD, survetugevus, veeimavus, tuleklass ja mõõdud.",
  },
  finnfoam: {
    title: "Finnfoam XPS, PIR ja EPS — tehnilised andmed",
    desc: "37 Finnfoam toote tehnilised andmed finnfoam.ee lehtedelt: soojusjuhtivus, survetugevus, mõõdud ja toimivusdeklaratsioonid.",
  },
  warmotech: {
    title: "Warmotech profiilid ja paneelid — tehnilised andmed",
    desc: "Warmotech M FRAME, PRO/PRO+, PA ja HS profiilide, paneelide ja kinnituste tehnilised andmed ning dokumendid.",
  },
} as const;
export type DataBrand = keyof typeof DATA_BRANDS;

export async function getProductData(input: DataBrand | { data: DataBrand }) {
  const brand = typeof input === "string" ? input : input.data;
  if (!(brand in DATA_BRANDS)) throw new Error("Unknown brand");
  const { marked } = await import("marked");
  const sources = {
    "estplast-eps": () => import("@/content/data/estplast-eps.md?raw"),
    finnfoam: () => import("@/content/data/finnfoam.md?raw"),
    warmotech: () => import("@/content/data/warmotech.md?raw"),
  } as const;
  const md = (await sources[brand]()).default.replace(/\]\(\.\/[^)]+\.md\)/g, "]");
  return { html: await marked.parse(md, { gfm: true }) };
}
