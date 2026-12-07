import pirAlk from "@/assets/finnfoam-products/pir-alk.png.asset.json";
import pirBi from "@/assets/finnfoam-products/pir-bi.jpg.asset.json";
import pirFr from "@/assets/finnfoam-products/pir-fr.png.asset.json";
import pirGyl from "@/assets/finnfoam-products/pir-gyl.png.asset.json";
import pirPlk from "@/assets/finnfoam-products/pir-plk.png.asset.json";
import pirSauna from "@/assets/finnfoam-products/pir-sauna.png.asset.json";
import xpsCw from "@/assets/finnfoam-products/xps-cw.jpg.asset.json";
import xpsFi from "@/assets/finnfoam-products/xps-fi.jpg.asset.json";
import xpsFk from "@/assets/finnfoam-products/xps-fk.jpg.asset.json";
import xpsFl from "@/assets/finnfoam-products/xps-fl.jpg.asset.json";
import xpsK600 from "@/assets/finnfoam-products/xps-k600.jpg.asset.json";
import xpsLbLs from "@/assets/finnfoam-products/xps-lb-ls.jpg.asset.json";
import xpsUra from "@/assets/finnfoam-products/xps-ura.png.asset.json";
import xpsVundamendivorm from "@/assets/finnfoam-products/xps-vundamendivorm.jpg.asset.json";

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
