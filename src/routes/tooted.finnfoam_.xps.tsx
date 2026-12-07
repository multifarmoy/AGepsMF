import { seoMeta } from "@/lib/lang-path";
import { createFileRoute } from "@tanstack/react-router";
import { BRAND_SHARE_META } from "@/lib/share-image";
import { FinnfoamRangeView } from "@/components/FinnfoamRangeView";

export const Route = createFileRoute("/tooted/finnfoam_/xps")({
  head: ({ match }) => ({ meta: [
      ...seoMeta(match.context.lang, { et: ["Finnfoam XPS soojustusplaadid — Estplast", "Finnfoam pressitud polüstüreeni (XPS) plaadid vundamendile, põrandale, katusele ja seinale. Mõõdud, λ ja tugevus."], en: ["Finnfoam XPS insulation boards — Estplast", "Finnfoam extruded polystyrene (XPS) boards for foundations, floors, roofs and walls. Sizes, λ and strength."], ru: ["Плиты Finnfoam XPS — экструдированный пенополистирол | Estplast", "Плиты Finnfoam XPS для фундамента, цоколя, пола по грунту, инверсионной кровли и стен: классы, λD, прочность на сжатие и декларации. Продаёт Estplast, Маарду."], lv: ["Finnfoam XPS siltumizolācijas plātnes — Estplast", "Finnfoam ekstrudēta polistirola (XPS) plātnes pamatiem, grīdām, jumtiem un sienām. Izmēri, λD, spiedes izturība un deklarācijas. Pārdod Estplast, Mārdu."] }),
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }, ...BRAND_SHARE_META,
  ] }),
  component: () => <FinnfoamRangeView />,
});

