export const GUIDE_GROUPS = ["eps", "xps", "pir", "other"] as const;
export type GuideGroup = (typeof GUIDE_GROUPS)[number];
export type GuideFilter = "all" | GuideGroup;
type LocalTitle = Record<"et" | "en" | "ru", string>;

export type UsefulLink = {
  title: LocalTitle;
  href: string;
  /** An article comparing materials may intentionally appear under more than one filter. */
  groups: GuideGroup[];
};

export const usefulLinks: UsefulLink[] = [
  { title: { et: "Polüstüreeni ja EPS-i ajalugu", en: "The history of polystyrene and EPS", ru: "История полистирола и EPS" }, href: "/kasulikku/eps-history", groups: ["eps"] },
  { title: { et: "Valge või Silver? Kuidas valida fassaadi EPS-plaati", en: "White or Silver? How to choose a facade EPS board", ru: "Белый или Silver? Как выбрать фасадную плиту EPS" }, href: "/kasulikku/fassaadi-eps-valik", groups: ["eps"] },
  { title: { et: "Millest EPS toodetakse ja kuidas toimib ringmajandus?", en: "What EPS is made of and how its circular economy works", ru: "Из чего делают EPS и как работает его вторичная переработка" }, href: "/kasulikku/toorainetest", groups: ["eps"] },
  { title: { et: "Mitu kihti soojustust – kas on mõtet?", en: "Several layers of insulation – is it worth it?", ru: "Несколько слоёв утеплителя – есть ли смысл?" }, href: "/kasulikku/mitu-kihti-soojustust", groups: ["eps"] },
  { title: { et: "Kõige soojemad lahendused", en: "The warmest insulation solutions", ru: "Самые тёплые решения" }, href: "/kasulikku/koige-soojemad-lahendused", groups: ["eps", "pir"] },
  { title: { et: "EPS ja XPS – koormus- ja soojustusnäitajad", en: "EPS and XPS — load and insulation values", ru: "EPS и XPS — нагрузка и теплоизоляционные показатели" }, href: "/kasulikku/eps-ja-xps-koormus-ja-soojustusnaitajad", groups: ["eps", "xps"] },
  { title: { et: "FF-PIR väikse kaldega ja lamekatustel", en: "FF-PIR on low-slope and flat roofs", ru: "FF-PIR на малоуклонных и плоских крышах" }, href: "/kasulikku/ff-pir-katused", groups: ["pir"] },
  { title: { et: "Soojustuse kalkulaator: mitu plaati ja pakki on vaja?", en: "Insulation calculator: how many boards and packs do I need?", ru: "Калькулятор утепления: сколько плит и упаковок нужно?" }, href: "/kasulikku/kuidas-kasutada-soojustuse-kalkulaatorit", groups: ["other"] },
  { title: { et: "Kui palju Warmotechi profiili vaja? Optimaatori kasutusjuhend", en: "How much Warmotech profile do you need? Optimator user guide", ru: "Сколько профиля Warmotech нужно? Руководство по оптиматору" }, href: "/kasulikku/warmotech-optimaatori-juhend", groups: ["other"] },
  { title: { et: "Akende paigaldus nurgikutega on ajalugu", en: "Window installation with metal brackets is history", ru: "Монтаж окон на металлических уголках остался в прошлом" }, href: "/kasulikku/akende-paigaldus-nurgikutega-on-ajalugu", groups: ["other"] },
  { title: { et: "Estplast: Soojusta tõhusalt, säästa energialt", en: "Estplast: insulate efficiently, save energy", ru: "Estplast: эффективное утепление — экономия энергии" }, href: "/kasulikku/estplast-soojusta-tohusalt-saasta-energialt", groups: ["eps"] },
  { title: { et: "Fassaadide soojustus- ja renoveerimistööde abimaterjalid korteriühistutele", en: "Facade insulation and renovation guide for apartment associations", ru: "Материалы по утеплению и реновации фасадов для квартирных товариществ" }, href: "/kasulikku/fassaadide-renoveerimise-abimaterjal", groups: ["eps"] },
  { title: { et: "Fassaadide hingamise arvutus", en: "Facade moisture and vapour movement calculation", ru: "Расчёт влажностного режима фасадов" }, href: "/kasulikku/fassaadide-hingamise-arvutus", groups: ["eps"] },
  { title: { et: "Elamute ehitusfüüsikaline uuring", en: "Building-physics study of residential buildings", ru: "Исследование строительной физики жилых зданий" }, href: "/kasulikku/elamute-ehitusfuusikaline-uuring", groups: ["other"] },
  { title: { et: "Suurpaneelelamute uuringu lõppraport", en: "Final report on large-panel residential buildings", ru: "Итоговый отчёт по исследованию крупнопанельных жилых домов" }, href: "/kasulikku/suurpaneelelamute-uuringu-loppraport", groups: ["other"] },
  { title: { et: "Tulekindel ehitus EPS-ga", en: "Fire-safe construction with EPS", ru: "Пожаробезопасное строительство с EPS" }, href: "/kasulikku/tulekindel-ehitus-eps-ga", groups: ["eps"] },
  { title: { et: "VV määrus energiatõhususe miinimumnõuete kohta (09.01.2013)", en: "Government regulation on minimum energy-performance requirements (09.01.2013)", ru: "Постановление правительства о минимальных требованиях к энергоэффективности (09.01.2013)" }, href: "/kasulikku/energiatohususe-miinimumnouded-2013", groups: ["other"] },
  { title: { et: "Jääkide kogumise juhend — Estplast Tootmine OÜ", en: "Offcut collection guide — Estplast Tootmine OÜ", ru: "Руководство по сбору остатков — Estplast Tootmine OÜ" }, href: "/kasulikku/jaakide-kogumise-juhend", groups: ["eps"] },
  { title: { et: "Mis on Warmotech? Soe raam akna ümber", en: "What is Warmotech? A warm frame around the window", ru: "Что такое Warmotech? Тёплая рама вокруг окна" }, href: "/kasulikku/mis-on-warmotech", groups: ["other"] },
  { title: { et: "Mis on Finnfoam? Soojustus sinna, kus on märg ja raske", en: "What is Finnfoam? Insulation for wet and demanding locations", ru: "Что такое Finnfoam? Утепление там, где влажно и тяжело" }, href: "/kasulikku/mis-on-finnfoam", groups: ["xps", "pir", "other"] },
  { title: { et: "Warmotech PRO+ ja PRO tehniline leht", en: "Warmotech PRO+ and PRO technical data sheet", ru: "Технический лист Warmotech PRO+ и PRO" }, href: "/kasulikku/warmotech-pro-tehniline-leht", groups: ["other"] },
  { title: { et: "Warmotechi PRO/PRO+ süsteemi paigaldusjuhend", en: "Warmotech PRO/PRO+ system assembly instructions", ru: "Инструкция по монтажу системы Warmotech PRO/PRO+" }, href: "/kasulikku/warmotech-pro-paigaldusjuhend", groups: ["other"] },
  { title: { et: "FF-Floor EPS 100S — aluspõranda lahendus", en: "FF-Floor EPS 100S — ground-bearing floor system", ru: "FF-Floor EPS 100S — решение для пола по грунту" }, href: "/tooted/finnfoam#ff-floor", groups: ["other"] },
];

export function filterGuidesByGroup(group: GuideFilter) {
  return group === "all" ? usefulLinks : usefulLinks.filter((link) => link.groups.includes(group));
}
