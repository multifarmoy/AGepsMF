const pirAlk = { url: "/assets/finnfoam-products/pir-alk.png" } as const;
const pirBi = { url: "/assets/finnfoam-products/pir-bi.jpg" } as const;
const pirFr = { url: "/assets/finnfoam-products/pir-fr.png" } as const;
const pirGyl = { url: "/assets/finnfoam-products/pir-gyl.png" } as const;
const pirPlk = { url: "/assets/finnfoam-products/pir-plk.png" } as const;
const pirSauna = { url: "/assets/finnfoam-products/pir-sauna.png" } as const;
const xpsCw = { url: "/assets/finnfoam-products/xps-cw.jpg" } as const;
const xpsFi = { url: "/assets/finnfoam-products/xps-fi.jpg" } as const;
const xpsFk = { url: "/assets/finnfoam-products/xps-fk.jpg" } as const;
const xpsFl = { url: "/assets/finnfoam-products/xps-fl.jpg" } as const;
const xpsK600 = { url: "/assets/finnfoam-products/xps-k600.jpg" } as const;
const xpsLbLs = { url: "/assets/finnfoam-products/xps-lb-ls.jpg" } as const;
const xpsUra = { url: "/assets/finnfoam-products/xps-ura.png" } as const;
const xpsVundamendivorm = { url: "/assets/finnfoam-products/xps-vundamendivorm.jpg" } as const;
/** Official Finnfoam product photos; variants share an image only within the same product family. */
export const FINNFOAM_XPS_IMAGES: Record<string, string> = {
  "sirge-servaga": xpsFi.url,
  poolsulundiga: xpsFl.url,
  "sulundiga-fk": xpsFk.url,
  "soonestatud-plaat-ura": xpsUra.url,
  keldrisein: xpsCw.url,
  "seina-ja-laeplaadid": xpsK600.url,
  "l-plokk-lbs-plaatvundamendile": xpsLbLs.url,
  vundamendivormid: xpsVundamendivorm.url,
};

export const FINNFOAM_PIR_IMAGES: Record<string, string> = {
  "ff-pir-alk": pirAlk.url,
  "ff-pir-ali": pirAlk.url,
  "ff-pir-40-als": pirAlk.url,
  "ff-pir-k600": pirAlk.url,
  "ff-pir-k900": pirAlk.url,
  "ff-pir-sauna": pirSauna.url,
  "ff-pir-bi": pirBi.url,
  "ff-pir-gyl": pirGyl.url,
  "ff-pir-pl": pirPlk.url,
  "ff-pir-fr": pirFr.url,
};
