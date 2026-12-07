// Local copies of the Kasulikku articles and guides (Markdown re-typeset from estplast.ee sources).
export type GuideMeta = {
  title: string;
  desc: string;
  /** Local same-origin copy of the original PDF, when one exists. */
  pdf?: string;
  /** Page count of the original PDF. */
  pages?: number;
  /** Who published the original document. */
  publisher?: string;
  /** Official online original (e.g. Riigi Teataja), shown as a header button. */
  official?: { label: string; href: string };
  lang: "et" | "en";
  /** Full translations of the article body (files `<slug>.<lang>.md` next to the Estonian source). */
  translations?: Partial<Record<GuideLang, { title: string; desc: string }>>;
};
export type GuideLang = "en" | "ru" | "lv";

export const GUIDES: Record<string, GuideMeta> = {
  "eps-history": {"title": "Polüstüreeni ja EPS-i ajalugu", "desc": "Polüstüreeni ja EPS-i areng, tooraine, keemiline ehitus, tahkete plastide võrdlus ning ringlussevõtu võimalused.", "publisher": "Estplast", "lang": "et", "translations": {"en": {"title": "The history of polystyrene and EPS", "desc": "The development of polystyrene and EPS, raw materials, chemical structure, solid-polymer comparisons and recycling routes."}, "ru": {"title": "История полистирола и EPS", "desc": "Развитие полистирола и EPS, сырьё, химическое строение, сравнение твёрдых пластиков и способы переработки."}, "lv": {"title": "Polistirola un EPS vēsture", "desc": "Polistirola un EPS attīstība, izejvielas, ķīmiskā uzbūve, cietu plastmasu salīdzinājums un pārstrādes iespējas."}}},
  keskkonnadeklaratsioon: { title: "Keskkonnadeklaratsioon (EPD)", desc: "Estplast EPS-toodete keskkonnadeklaratsioon EN 15804+A2 ja ISO 14025 järgi: elutsükli keskkonnamõju, GWP ja materjali andmed.", pdf: "/kasulikku/keskkonnadeklaratsioon.pdf", pages: 15, publisher: "Estplast Tootmine OÜ / RTS", lang: "en" },
  "mis-on-eps": { title: "Mis on EPS?", desc: "EPS-i omadused, kuidas Estplast EPS-plaate toodab ja Estplasti oma katselabor (Tinius Olsen H5K-T, EVS-EN 13163).", publisher: "Estplast", lang: "et",
    translations: {
      en: { title: "What is EPS?", desc: "Properties of EPS, how Estplast makes its EPS boards and Estplast's own test laboratory (Tinius Olsen H5K-T, EVS-EN 13163)." },
      ru: { title: "Что такое EPS?", desc: "Свойства EPS, как Estplast производит плиты EPS, и собственная испытательная лаборатория Estplast (Tinius Olsen H5K-T, EVS-EN 13163)." },
    } },
  "mis-on-warmotech": { title: "Mis on Warmotech? Soe raam akna ümber", desc: "Lihtne selgitus: kuidas Warmotechi raamid ja profiilid aitavad paigaldada akna soojustuse sisse ilma külmasillata, ning miks Warmotech kuulub Estplastiga samasse Finnfoam kontserni.", publisher: "Estplast", lang: "et",
    translations: {
      ru: { title: "Что такое Warmotech? Тёплая рама вокруг окна", desc: "Простое объяснение: как рамы и профили Warmotech помогают установить окно в слой утеплителя без мостиков холода и почему Warmotech и Estplast принадлежат группе Finnfoam." },
    } },
  "warmotech-pro-tehniline-leht": { title: "Warmotech PRO+ ja PRO tehniline leht", desc: "PRO+ ja PRO profiilide mõõdud, kõrgused, U-arvud, SFS Intec kruvid, hübriidliim, Warmotechi ja XPS-kihi näitajad ning lubatud koormus tugipunktis — tootja tehniliste lehtede tõlge.", pdf: "/kasulikku/warmotech-pro-plus-tehniline-leht.pdf", pages: 2, publisher: "Warmotech", lang: "et",
    translations: {
      en: { title: "Warmotech PRO+ and PRO technical data sheet", desc: "Dimensions, heights, U-values, SFS Intec screws, hybrid adhesive, Warmotech and XPS layer properties and support-point loads of PRO+ and PRO profiles, from the manufacturer's data sheets." },
      ru: { title: "Технический лист Warmotech PRO+ и PRO", desc: "Размеры, высоты, U-значения, шурупы SFS Intec, гибридный клей, характеристики слоёв Warmotech и XPS и нагрузки в точке опоры профилей PRO+ и PRO — перевод технических листов производителя." },
    } },
  "warmotech-pro-paigaldusjuhend": { title: "Warmotechi PRO/PRO+ süsteemi paigaldusjuhend", desc: "Samm-sammult: profiilide lõikamine, puurimine ja liimimine, kruvide pikkused seinamaterjali järgi, liited, toed, akna kinnitamine ja näidisskeemid — tootja paigaldusjuhendi tõlge.", pdf: "/kasulikku/warmotech-pro-paigaldusjuhend.pdf", pages: 27, publisher: "Warmotech", lang: "et",
    translations: {
      en: { title: "Warmotech PRO/PRO+ system assembly instructions", desc: "Step by step: cutting, drilling and gluing the profiles, screw lengths by wall material, joints, supports, fixing the window and example diagrams — from the manufacturer's instructions." },
      ru: { title: "Инструкция по монтажу системы Warmotech PRO/PRO+", desc: "Пошагово: резка, сверление и приклеивание профилей, длина шурупов по материалу стены, стыки, опоры, крепление окна и примеры схем — перевод инструкции производителя." },
    } },
  "fassaadi-eps-valik": { title: "Valge või Silver? Kuidas valida fassaadi EPS-plaati", desc: "Lihtne juhend: mida tähendab λ, kui paks peab valge EPS 60 Fassaad olema, et hoida sooja sama hästi kui Silver, millal kumbagi valida ja kuidas võrdlustööriista lugeda.", publisher: "Estplast", lang: "et",
    translations: {
      en: { title: "White or Silver? How to choose a facade EPS board", desc: "A plain guide: what λ means, how thick white EPS 60 Fassaad must be to keep the heat in as well as Silver, when to choose which, and how to read the comparison tool." },
      ru: { title: "Белый или Silver? Как выбрать фасадную плиту EPS", desc: "Простое руководство: что означает λ, какой толщины должна быть белая EPS 60 Fassaad, чтобы держать тепло как Silver, когда что выбирать и как читать инструмент сравнения." },
    } },
  "kuidas-kasutada-soojustuse-kalkulaatorit": { title: "Soojustuse kalkulaator: mitu plaati ja pakki on vaja?", desc: "Lühidalt: maja mõõdud, seinad ja plaadi paksus — tulemuseks plaatide ja pakkide arv.", publisher: "Estplast", lang: "et",
    translations: {
      en: { title: "Insulation calculator: how many boards and packs do I need?", desc: "In short: house size, walls and board thickness give the number of boards and packs." },
      ru: { title: "Калькулятор утепления: сколько плит и упаковок нужно?", desc: "Кратко: размеры дома, стены и толщина плиты дают количество плит и упаковок." },
    } },
  "warmotech-optimaatori-juhend": { title: "Kui palju Warmotechi profiili vaja? Optimaatori kasutusjuhend", desc: "PRO/PRO+ või M FRAME, avade sisestamine ja import failidest, tellimisviisid (vähim jääk või üks pikkus), tulemuse lugemine ja salvestamine.", publisher: "Estplast", lang: "et",
    translations: {
      en: { title: "How much Warmotech profile do you need? Optimator user guide", desc: "PRO/PRO+ or M FRAME, entering openings and importing from files, ordering options (lowest waste or single length), reading and saving the result." },
      ru: { title: "Сколько профиля Warmotech нужно? Руководство по оптиматору", desc: "PRO/PRO+ или M FRAME, ввод проёмов и импорт из файлов, варианты заказа (минимум отходов или одна длина), чтение и сохранение результата." },
    } },
  "toorainetest": { title: "Millest EPS toodetakse ja kuidas toimib ringmajandus?", desc: "EPS-i ressursitõhusus, jäätmevaba tootmine, ehitusplatsi jääkide kogumine, lahustipõhine ringlussevõtt ja biopõhine toore.", publisher: "Estplast", lang: "et" },
  "mitu-kihti-soojustust": { title: "Mitu kihti soojustust – kas on mõtet?", desc: "Üks 200 mm kiht või kaks kihti 200 + 150 mm: soojustakistus, soojuskadu, aastane küttekulu ja millal teine kiht ära tasub.", publisher: "Estplast", lang: "et" },
  "koige-soojemad-lahendused": { title: "Kõige soojemad lahendused", desc: "Madalaim λD ja suurim soojustakistus R_D: Estplasti EPS ja Finnfoami PIR- ja EPS-plaadid kõrvuti, seina näide külmal päeval ja valikujuhis.", publisher: "Estplast", lang: "et" },
  "ff-pir-katused": {
    title: "FF-PIR väikse kaldega ja lamekatustel",
    desc: "FF-PIR ALK- ja BIL-plaadid, kaksikihiline paigaldus, kinnitite arv, soojustuspaksuste näited ja Broof(t2) katusekonstruktsiooni klassifikatsioon.",
    publisher: "Finnfoam",
    official: { label: "Finnfoam.fi", href: "https://finnfoam.fi/kayttokohteet/loivat-katot/loivat-katot-ff-pir/" },
    lang: "et",
    translations: {
      en: { title: "FF-PIR on low-slope and flat roofs", desc: "FF-PIR ALK and BIL boards, two-layer installation, fastener counts, example insulation thicknesses and the Broof(t2) roof-system classification." },
      ru: { title: "FF-PIR на малоуклонных и плоских крышах", desc: "Плиты FF-PIR ALK и BIL, двухслойный монтаж, количество креплений, примеры толщины утепления и классификация кровельной системы Broof(t2)." },
      lv: { title: "FF-PIR mazas slīpuma un plakanajiem jumtiem", desc: "FF-PIR ALK un BIL plātnes, divkārtu montāža, stiprinājumu skaits, siltumizolācijas biezuma piemēri un jumta sistēmas Broof(t2) klasifikācija." },
    },
  },
  "eps-ja-xps-koormus-ja-soojustusnaitajad": { title: "EPS ja XPS – koormus- ja soojustusnäitajad", desc: "Estplasti EPS-perimeeterplaadid ja Finnfoami XPS kõrvuti: lühi- ja pikaajaline koormus, λD, soojustakistus, soklisoojustuse kõrgus ja valikusuunis — allikapõhised andmed.", publisher: "Estplast", lang: "et",
    translations: {
      en: { title: "EPS and XPS – Load and insulation values", desc: "Estplast EPS perimeter boards and Finnfoam XPS side by side: short- and long-term load, λD, thermal resistance, plinth insulation height and a selection guide — source-based data." },
      lv: { title: "EPS un XPS – slodzes un siltumizolācijas rādītāji", desc: "Estplast EPS perimetra plātnes un Finnfoam XPS blakus: īslaicīga un ilgstoša slodze, λD, siltuma pretestība, cokola siltinājuma augstums, ikdienas piemēri un izvēles ceļvedis." },
      ru: { title: "EPS и XPS – нагрузка и теплоизоляционные показатели", desc: "Периметровые плиты Estplast EPS и Finnfoam XPS рядом: кратковременная и длительная нагрузка, λD, термическое сопротивление, высота утепления цоколя и ориентир для выбора — данные по источникам." },
    } },
  "mis-on-finnfoam": { title: "Mis on Finnfoam? Soojustus sinna, kus on märg ja raske", desc: "Lihtne selgitus Finnfoami XPS-, PIR- ja EPS-plaatidest: kuhu need sobivad, kus on tootelehed, ning miks Finnfoam Oy on Estplasti omanik.", publisher: "Estplast", lang: "et",
    translations: {
      ru: { title: "Что такое Finnfoam? Утепление там, где влажно и тяжело", desc: "Простое объяснение плит Finnfoam XPS, PIR и EPS: области применения, страницы продукции и почему Finnfoam Oy является владельцем Estplast." },
    } },
  "akende-paigaldus-nurgikutega-on-ajalugu": { title: "Akende paigaldus nurgikutega on ajalugu", desc: "Miks soojustuse tasapinda paigaldatud aken ja termoprofiil asendavad metallnurgikud.", publisher: "Warmotech / Estplast", lang: "et",
    translations: {
      ru: { title: "Монтаж окон на металлических уголках остался в прошлом", desc: "Почему окно, установленное в плоскости утеплителя, и термопрофиль заменяют металлические уголки." },
    } },
  "estplast-soojusta-tohusalt-saasta-energialt": { title: "Estplast: Soojusta tõhusalt, säästa energialt", desc: "Kuidas EPS-soojustus vähendab hoone energiakulu.", publisher: "Estplast", lang: "et",
    translations: {
      ru: { title: "Estplast: эффективное утепление — экономия энергии", desc: "Как утепление EPS снижает энергопотребление здания." },
    } },
  "fassaadide-renoveerimise-abimaterjal": { title: "Fassaadide soojustus- ja renoveerimistööde abimaterjalid korteriühistutele", desc: "Abimaterjal korteriühistutele fassaadide soojustamiseks ja renoveerimiseks.", pdf: "/kasulikku/fassaadide-renoveerimise-abimaterjal.pdf", pages: 47, publisher: "Eesti Maalrite Liit", lang: "et" },
  "fassaadide-hingamise-arvutus": { title: "Fassaadide hingamise arvutus", desc: "Soojustatud fassaadide niiskus- ja veeauru liikumise arvutus.", pdf: "/kasulikku/fassaadide-hingamise-arvutus.pdf", pages: 14, publisher: "Tarmatrade", lang: "et" },
  "elamute-ehitusfuusikaline-uuring": { title: "Elamute ehitusfüüsikaline uuring", desc: "Renoveeritud ja vähemalt üks aasta ekspluatatsioonis olnud elamute ehitusfüüsikalise olukorra uuring.", pdf: "/kasulikku/elamute-ehitusfuusikaline-uuring.pdf", pages: 91, publisher: "Tallinna Tehnikakõrgkool", lang: "et" },
  "suurpaneelelamute-uuringu-loppraport": { title: "Suurpaneelelamute uuringu lõppraport", desc: "Suurpaneelelamute tehnilise seisukorra ja renoveerimislahenduste uuringu lõppraport.", pdf: "/kasulikku/suurpaneelelamute-uuringu-loppraport.pdf", pages: 188, lang: "et" },
  "tulekindel-ehitus-eps-ga": { title: "Tulekindel ehitus EPS-ga", desc: "Tuleohutu ehitamine EPS-soojustusega: tulekahju staadiumid, nõuded ja lahendused.", pdf: "/kasulikku/tulekindel-ehitus-eps-ga.pdf", pages: 20, publisher: "EUMEPS", lang: "et" },
  "energiatohususe-miinimumnouded-2013": { title: "VV määrus energiatõhususe miinimumnõuete kohta (09.01.2013)", desc: "Vabariigi Valitsuse määrus nr 68 „Energiatõhususe miinimumnõuded“ (kehtis 09.01.2013–26.01.2014): energiatõhususarvu piirväärtused, välispiirete soojusläbivus ja energiaarvutus. Ajalooline sõnastus — kehtivad nõuded on määruses nr 63.", pdf: "/kasulikku/energiatohususe-miinimumnouded-2013.pdf", pages: 8, publisher: "Vabariigi Valitsus · Riigi Teataja", official: { label: "Ava Riigi Teatajas", href: "https://www.riigiteataja.ee/akt/105092012004" }, lang: "et" },
  "jaakide-kogumise-juhend": { title: "Jääkide kogumise juhend — Estplast Tootmine OÜ", desc: "Kuidas koguda ja tagastada EPS-i jääke.", publisher: "Estplast Tootmine OÜ", lang: "et",
    translations: {
      ru: { title: "Руководство по сбору остатков — Estplast Tootmine OÜ", desc: "Как собирать и возвращать остатки EPS." },
    } },
};
export type GuideSlug = string;

/** Plain-text Markdown view (opens in the browser) and the downloadable .md file. */
export const guideMarkdownView = (slug: string, lang?: GuideLang) => `/kasulikku/md/${slug}${lang ? `?lang=${lang}` : ""}`;
export const guideMarkdownFile = (slug: string, lang?: GuideLang) => `/kasulikku/${slug}${lang ? `.${lang}` : ""}.md`;

const files = import.meta.glob<{ html: string; source: string | null; toc: { id: string; text: string; level: 2 | 3 }[] }>(
  "/src/content/kasulikku/*.md", { query: "?guide-html", import: "default" },
);

export async function getGuide(slug: string) {
  const load = files[`/src/content/kasulikku/${slug}.md`];
  if (!Object.hasOwn(GUIDES, slug) || !load) throw new Error("Unknown guide");
  return load();
}

/** Estonian original plus every translation listed in GUIDES, compiled at build time. */
export async function getGuideAllLangs(slug: string) {
  const et = await getGuide(slug);
  const langs = Object.keys(GUIDES[slug].translations ?? {}) as GuideLang[];
  const translated: Partial<Record<GuideLang, Awaited<ReturnType<typeof getGuide>>>> = {};
  for (const l of langs) {
    const load = files[`/src/content/kasulikku/${slug}.${l}.md`];
    if (load) translated[l] = await load();
  }
  return { et, translated };
}
