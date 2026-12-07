import { renderCmsMarkdown } from "@/lib/cms";
const pakendimaht = { url: "/assets/uus_pakendimaht.pdf" } as const;
/**
 * Solutions (lahendused): one page per construction, linking both ways with the products that suit it.
 * Body text is the Estplast application copy with ET/EN/RU/LV translations; products are those the copy names.
 */
const raw = import.meta.glob<string>("./lahendused/*.md", { eager: true, query: "?raw", import: "default" });
const body = (file: string) => {
  const hit = Object.entries(raw).find(([p]) => p.endsWith(`/${file}.md`));
  return hit ? renderCmsMarkdown(hit[1].replace("PAKENDIMAHT_URL", pakendimaht.url)) : null;
};

type L4 = { et: string; en: string; ru: string; lv: string };
export type Solution = { slug: string; title: L4; lede: L4; products: string[]; partner?: { to: "/tooted/finnfoam"; label: L4 }; html: L4 };

const def = (slug: string, title: L4, lede: L4, products: string[], partner?: Solution["partner"]): Solution => {
  const translated = (lang: keyof L4) => {
    const text = body(lang === "et" ? slug : `${slug}.${lang}`);
    if (text == null) throw new Error(`Missing solution text: ${slug}.${lang}`);
    return text;
  };
  return { slug, title, lede, products, ...(partner ? { partner } : {}), html: { et: translated("et"), en: translated("en"), ru: translated("ru"), lv: translated("lv") } };
};

export const SOLUTIONS: Solution[] = [
  def("fassaadid",
    { et: "Fassaadid", en: "Facades", ru: "Фасады", lv: "Fasādes" },
    { et: "Krohvitud fassaadide soojustus uusehituses ja renoveerimisel – fassaadiplaadid mõõtmetega 600 × 1000 mm.", en: "Rendered façade insulation in new construction and renovation – façade boards measuring 600 × 1000 mm.", ru: "Утепление оштукатуренных фасадов в новом строительстве и при реновации – фасадные плиты размером 600 × 1000 мм.", lv: "Apmetamu fasāžu siltināšana jaunbūvēs un renovācijā – fasāžu plātnes ar izmēriem 600 × 1000 mm." },
    ["eps-60-fassaad", "eps-60-silver-fassaad"]),
  def("katused",
    { et: "Katused", en: "Roofs", ru: "Крыши", lv: "Jumti" },
    { et: "Lamekatused, kaldekihid ja viilkatused — kerge tõsta, taluvad sammukoormust.", en: "Flat roofs, slope layers and pitched roofs — light to lift, withstand foot traffic.", ru: "Плоские кровли, уклонообразующие слои и скатные крыши — легко поднимать, выдерживают хождение.", lv: "Plakanie jumti, slīpuma slāņi un slīpie jumti — viegli pacelt, iztur staigāšanu." },
    ["eps-60", "eps-60-silver"]),
  def("karkasskonstruktsioonid",
    { et: "Karkasskonstruktsioonid", en: "Framed structures", ru: "Каркасные конструкции", lv: "Karkasa konstrukcijas" },
    { et: "Vähekoormatud tarindid: katuslaed, vahelaed, karkassseinad ja laagide vahele paigaldatav põrand.", en: "Lightly loaded structures: roof and intermediate floors, framed walls and floors between joists.", ru: "Малонагруженные конструкции: чердачные и междуэтажные перекрытия, каркасные стены и пол между лагами.", lv: "Maz noslogotas konstrukcijas: jumta un starpstāvu pārsegumi, karkasa sienas un grīdas starp lagām." },
    ["eps-60", "eps-60-silver", "eps-60-fassaad", "eps-60-silver-fassaad"]),
  def("porandad",
    { et: "Põrandad", en: "Floors", ru: "Полы", lv: "Grīdas" },
    { et: "Betoon- ja karkasspõrandate soojustus elamutest tööstushooneteni – vali plaatide survetugevus koormuse järgi.", en: "Insulation for concrete and framed floors from homes to industrial buildings – choose the boards' compressive strength according to the load.", ru: "Утепление бетонных и каркасных полов от жилых домов до промышленных зданий – выбирайте прочность плит на сжатие в зависимости от нагрузки.", lv: "Betona un karkasa grīdu siltināšana no mājām līdz rūpnīcām – plākšņu spiedes izturību izvēlas atbilstoši slodzei." },
    ["eps-80", "eps-100", "eps-100-silver", "eps-120-perimeeter-pluss", "eps-120-perimeeter-w", "eps-150-perimeeter-pluss", "eps-200-perimeeter-pluss", "eps-200-perimeeter-w", "eps-250-perimeeter-pluss"]),
  def("plaatvundament",
    { et: "Plaatvundament", en: "Slab foundation", ru: "Плитный фундамент", lv: "Plātņu pamats" },
    { et: "Plaatvundamendi alune soojustus EPS 100 plaatidest. ", en: "Under-slab insulation with EPS 100 boards. Finnfoam L-blocks suit the edge elements.", ru: "Утепление под плитой плитами EPS 100. Для краевых элементов подходят L-блоки Finnfoam.", lv: "Siltināšana zem plātnes ar EPS 100 plātnēm. Malu elementiem der Finnfoam L-bloki." },
    ["eps-100", "eps-100-silver"], { to: "/tooted/finnfoam", label: { et: "Finnfoami XPS-tooted", en: "Finnfoam XPS products", ru: "Продукция Finnfoam XPS", lv: "Finnfoam XPS produkti" } }),
  def("tehnovorgud",
    { et: "Tehnovõrgud", en: "Utility networks", ru: "Инженерные сети", lv: "Inženiertīkli" },
    { et: "Torustike ja kaablite soojustus pinnases — EPS 80 ja EPS 100, koormatud või niiskes kohas Perimeeter Pluss.", en: "Insulating pipes and cables in the ground — EPS 80 and EPS 100, Perimeeter Pluss where loads are high or the ground is damp.", ru: "Утепление трубопроводов и кабелей в грунте — EPS 80 и EPS 100, при высокой нагрузке или влажности Perimeeter Pluss.", lv: "Cauruļvadu un kabeļu siltināšana gruntī — EPS 80 un EPS 100, lielas slodzes vai mitruma vietās Perimeeter Pluss." },
    ["eps-80", "eps-100", "eps-120-perimeeter-pluss", "eps-150-perimeeter-pluss", "eps-200-perimeeter-pluss"]),
];

export const getSolution = (slug: string) => SOLUTIONS.find((s) => s.slug === slug);
/** Solutions that name this product (reverse link for product pages). */
export const solutionsFor = (productSlug: string) => SOLUTIONS.filter((s) => s.products.includes(productSlug));
