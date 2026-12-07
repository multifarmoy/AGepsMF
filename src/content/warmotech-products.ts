// Source-backed Warmotech frame systems (warmotech.com/et, read 2026-11-12). Unknown values stay out.
import type { Tri } from "@/lib/i18n";
const proProfile = { url: "/assets/warmotech-prosystem-profilis-gelt-kood.made.work.jpg" } as const;
const mframeProfile = { url: "/assets/warmotech-mframe-profiliai-2160x800-kood.made.work.jpg" } as const;
const samples = { url: "/assets/warmotech-kood.made.work.jpg" } as const;
const bracket = { url: "/assets/hero-slides/wt3_kood_made_work.jpg" } as const;
export type WarmotechProduct = {
  slug: string; name: string; tagline: Tri; intro: Tri[]; specs: [Tri, Tri][];
  certs: Tri[]; docs: { label: Tri; url: string }[]; photos: { src: string; alt: Tri }[];
  sourceUrl: string; suits: Tri[];
  /** Guides under /kasulikku that re-typeset this product's manufacturer PDFs as web pages. */
  webDocs?: { slug: string; label: Tri }[];
};
const S = "https://www.warmotech.com/s/";
const same = (s: string): Tri => ({ et: s, en: s, ru: s , lv: s });
const catalogue = { label: { et: "Tootekataloog 2026 (ENG)", en: "Product catalogue 2026 (ENG)", ru: "Каталог продукции 2026 (ENG)" , lv: "Produktu katalogs 2026 (ENG)" }, url: S + "Warmotech_CATALOGUE_2026-EN-compressed.pdf" };
const material: Tri = { et: "Materjali ETA-22/0454 ja EPD", en: "Material ETA-22/0454 and EPD", ru: "ETA-22/0454 и EPD на материал" , lv: "Materiāla ETA-22/0454 un EPD" };

export const warmotechProducts: WarmotechProduct[] = [
  {
    slug: "pro", name: "Warmotech PRO / PRO+",
    tagline: { et: "Termoraam raskematele akendele ja ustele soojustuskihis", en: "Thermal frame for heavier windows and doors in the insulation layer", ru: "Терморама для тяжёлых окон и дверей в слое утеплителя" , lv: "Termorāmis smagākiem logiem un durvīm siltumizolācijas slānī" },
    intro: [
      { et: "PRO-profiilid on mõeldud akende ja uste paigaldamiseks soojustuskihti. Kinnitusraam kinnitatakse seinale enne soojustamist ja aken kinnitatakse tugevalt raamile — ilma metallnurgikuteta, mis külma läbi juhiks.",
        en: "PRO profiles are made for installing windows and doors in the insulation layer. The frame is fixed to the wall before insulating, and the window is fixed firmly to the frame — without metal brackets that would let the cold through.",
        ru: "Профили PRO предназначены для монтажа окон и дверей в слой утеплителя. Раму крепят к стене до утепления, а окно надёжно крепят к раме — без металлических уголков, которые проводят холод." , lv: "PRO profili ir paredzēti logu un durvju montāžai siltumizolācijas slānī. Rāmi nostiprina pie sienas pirms siltināšanas, un logu stingri piestiprina pie rāmja — bez metāla leņķiem, kas veidotu aukstuma tiltus." },
      { et: "Profiil on tehtud 40–80 mm paksusest Warmotech-plaadist (ümbertöödeldud PUR/PIR), mis on tugev, mõõtmetelt stabiilne, veekindel ja summutab heli. Välisküljel on XPS-kiht: PRO puhul 20 mm, PRO+ puhul 30 mm. See lisab soojustust ja on hea nakkepind tihendustele.",
        en: "The profile is made from 40–80 mm Warmotech board (recycled PUR/PIR), which is strong, dimensionally stable, water-resistant and dampens sound. The outer side has an XPS layer: 20 mm on PRO, 30 mm on PRO+. It adds insulation and gives sealing products a good surface to stick to.",
        ru: "Профиль изготовлен из плиты Warmotech толщиной 40–80 мм (переработанный PUR/PIR): прочной, стабильной по размерам, влагостойкой и звукоизолирующей. Снаружи — слой XPS: 20 мм у PRO и 30 мм у PRO+. Он добавляет утепление и служит хорошей основой для герметиков." , lv: "Profils ir izgatavots no 40–80 mm biezas Warmotech plāksnes (pārstrādāts PUR/PIR), kas ir izturīga, ar stabiliem izmēriem, ūdensizturīga un slāpē skaņu. Ārpusē ir XPS slānis: PRO — 20 mm, PRO+ — 30 mm. Tas nodrošina papildu siltumizolāciju un labu saķeres virsmu blīvēšanas materiāliem." },
    ],
    specs: [
      [{ et: "Koostis", en: "Build-up", ru: "Состав" , lv: "Uzbūve" }, { et: "Warmotech-plaat + 20 mm XPS (PRO) või 30 mm XPS (PRO+)", en: "Warmotech board + 20 mm XPS (PRO) or 30 mm XPS (PRO+)", ru: "Плита Warmotech + 20 мм XPS (PRO) или 30 мм XPS (PRO+)" , lv: "Warmotech plāksne + 20 mm XPS (PRO) vai 30 mm XPS (PRO+)" }],
      [{ et: "Mehaaniline tugevus", en: "Mechanical strength", ru: "Механическая прочность" , lv: "Mehāniskā stiprība" }, { et: "alates 200 kg koormuspunkti kohta", en: "from 200 kg per load point", ru: "от 200 кг на точку нагрузки" , lv: "no 200 kg uz slodzes punktu" }],
      [{ et: "Standardpikkus", en: "Standard length", ru: "Стандартная длина" , lv: "Standarta garums" }, same("1215 / 2370 / 2750 mm")],
      [{ et: "Laius", en: "Width", ru: "Ширина" , lv: "Platums" }, same("80 mm")],
      [{ et: "Akna nihe soojustuskihti", en: "Window offset into insulation", ru: "Вынос окна в утеплитель" , lv: "Loga izvirzījums siltumizolācijas slānī" }, { et: "kuni 70, 80, 90 või 100 mm", en: "up to 70, 80, 90 or 100 mm", ru: "до 70, 80, 90 или 100 мм" , lv: "līdz 70, 80, 90 vai 100 mm" }],
      [{ et: "Soojusläbivus U", en: "Thermal transmittance U", ru: "Теплопередача U" , lv: "Siltuma caurlaidības koeficients U" }, { et: "alates 0,61 W/(m²·K)", en: "from 0.61 W/(m²·K)", ru: "от 0,61 Вт/(м²·К)" , lv: "no 0.61 W/(m²·K)" }],
    ],
    certs: [{ et: "Passiivmaja Instituudi sertifikaat", en: "Passive House Institute certificate", ru: "Сертификат Института пассивного дома" , lv: "Pasīvo ēku institūta sertifikāts" }, { et: "ift Rosenheim katsetulemused (MO-02)", en: "ift Rosenheim test results (MO-02)", ru: "Результаты испытаний ift Rosenheim (MO-02)" , lv: "ift Rosenheim testu rezultāti (MO-02)" }, material],
    docs: [
      { label: { et: "Tehniline leht PRO (ENG)", en: "Data sheet PRO (ENG)", ru: "Технический лист PRO (ENG)" , lv: "Tehnisko datu lapa PRO (ENG)" }, url: S + "Technical_datasheet_PRO_80_ENG.pdf" },
      { label: { et: "Tehniline leht PRO+ (ENG)", en: "Data sheet PRO+ (ENG)", ru: "Технический лист PRO+ (ENG)" , lv: "Tehnisko datu lapa PRO+ (ENG)" }, url: S + "Technical_datasheet_PRO_80_Plus_ENG.pdf" },
      { label: { et: "Paigaldusjuhend (ENG)", en: "Installation guide (ENG)", ru: "Инструкция по монтажу (ENG)" , lv: "Montāžas instrukcija (ENG)" }, url: S + "ENG_PROPROplus_system_assembly_.pdf" },
      { label: { et: "Passiivmaja sertifikaat (ENG)", en: "Passive House certificate (ENG)", ru: "Сертификат пассивного дома (ENG)" , lv: "Pasīvās ēkas sertifikāts (ENG)" }, url: S + "Passive_House_Insistute_Certificate_Warmotech_PRO_PRO.pdf" },
      { label: { et: "ift katsetulemused MO-02 (ENG)", en: "ift test results MO-02 (ENG)", ru: "Испытания ift MO-02 (ENG)" , lv: "ift testu rezultāti MO-02 (ENG)" }, url: S + "IFT_Nachweiss_ENG.pdf" },
      catalogue,
    ],
    photos: [
      { src: proProfile.url, alt: { et: "Warmotech PRO termoprofiil", en: "Warmotech PRO thermal profile", ru: "Термопрофиль Warmotech PRO" , lv: "Warmotech PRO termoprofiils" } },
      { src: samples.url, alt: { et: "Warmotech-plaadi kihilised proovitükid", en: "Layered Warmotech board samples", ru: "Образцы многослойной плиты Warmotech" , lv: "Daudzslāņu Warmotech plāksnes paraugi" } },
    ],
    sourceUrl: "https://www.warmotech.com/et/proeng",
    webDocs: [
      { slug: "warmotech-pro-tehniline-leht", label: { et: "Tehniline leht veebis (PRO+ ja PRO)", en: "Data sheet as a web page (PRO+ and PRO)", ru: "Технический лист на сайте (PRO+ и PRO)" , lv: "Tehnisko datu lapa tīmeklī (PRO+ un PRO)" } },
      { slug: "warmotech-pro-paigaldusjuhend", label: { et: "Paigaldusjuhend veebis", en: "Installation guide as a web page", ru: "Инструкция по монтажу на сайте" , lv: "Montāžas instrukcija tīmeklī" } },
    ],
    suits: [
      { et: "Rasked kolmekordse klaasiga aknad ja välisuksed", en: "Heavy triple-glazed windows and entrance doors", ru: "Тяжёлые окна с тройным остеклением и входные двери" , lv: "Smagi logi ar trīskāršu stiklojumu un ārdurvis" },
      { et: "Passiivmajad ja liginullenergiahooned", en: "Passive houses and nearly zero-energy buildings", ru: "Пассивные дома и здания почти нулевой энергии" , lv: "Pasīvās ēkas un gandrīz nulles enerģijas ēkas" },
      { et: "Uusehitis ja korterelamu renoveerimine", en: "New builds and apartment block renovation", ru: "Новостройки и реновация многоквартирных домов" , lv: "Jaunbūves un daudzdzīvokļu ēku renovācija" },
    ],
  },
  {
    slug: "m-frame", name: "Warmotech M FRAME",
    tagline: { et: "Profiilid ja roostevabad konsoolid akna tõstmiseks paksu soojustuse sisse", en: "Profiles and stainless brackets for moving the window out into thick insulation", ru: "Профили и нержавеющие консоли для выноса окна в толстый слой утеплителя" , lv: "Profili un nerūsējošā tērauda konsoles loga izvirzīšanai biezā siltumizolācijas slānī" },
    intro: [
      { et: "M FRAME süsteemiga tõstetakse aken avast väljapoole, soojustuskihi sisse. Warmotechi profiilid loovad täiendava paigaldusraami, mis vähendab soojuskadu kogu akna ümbermõõdu ulatuses.",
        en: "With the M FRAME system the window is moved out of the opening into the insulation layer. Warmotech profiles form an extra installation frame that reduces heat loss around the whole window.",
        ru: "Система M FRAME выносит окно из проёма наружу, в слой утеплителя. Профили Warmotech образуют дополнительную монтажную раму, которая снижает теплопотери по всему периметру окна." , lv: "Ar M FRAME sistēmu logu izvirza no ailas uz āru, siltumizolācijas slānī. Warmotech profili veido papildu montāžas rāmi, kas samazina siltuma zudumus pa visu loga perimetru." },
      { et: "Süsteem koosneb Warmotechi profiilidest ning roostevabast terasest klambritest ja konsoolidest: M120 soojustusele kuni 190 mm ja M180 soojustusele kuni 280 mm. Välised aknapõsed jäävad kitsamaks — tuppa tuleb rohkem valgust ja aknalauale jääb rohkem ruumi.",
        en: "The system consists of Warmotech profiles plus stainless steel clamps and brackets: M120 for insulation up to 190 mm and M180 for up to 280 mm. The outer reveals become narrower — more daylight comes in and there is more room for the window sill.",
        ru: "Система состоит из профилей Warmotech и зажимов и консолей из нержавеющей стали: M120 для утеплителя до 190 мм и M180 — до 280 мм. Наружные откосы становятся уже: в комнату попадает больше света, а для подоконника остаётся больше места." , lv: "Sistēmu veido Warmotech profili, kā arī nerūsējošā tērauda skavas un konsoles: M120 siltumizolācijai līdz 190 mm un M180 — līdz 280 mm. Ārējās loga ailas malas kļūst šaurākas — telpā ieplūst vairāk dienasgaismas un palodzei ir vairāk vietas." },
    ],
    specs: [
      [{ et: "Väljaaste", en: "Projection", ru: "Вынос" , lv: "Izvirzījums" }, same("120–280 mm")],
      [{ et: "Konsoolid", en: "Brackets", ru: "Консоли" , lv: "Konsoles" }, { et: "M120 (soojustus kuni 190 mm), M180 (kuni 280 mm)", en: "M120 (insulation up to 190 mm), M180 (up to 280 mm)", ru: "M120 (утеплитель до 190 мм), M180 (до 280 мм)" , lv: "M120 (siltumizolācija līdz 190 mm), M180 (līdz 280 mm)" }],
      [{ et: "Klambrid", en: "Clamps", ru: "Зажимы" , lv: "Skavas" }, { et: "roostevaba teras", en: "stainless steel", ru: "нержавеющая сталь" , lv: "nerūsējošais tērauds" }],
      [{ et: "Profiili pikkus", en: "Profile length", ru: "Длина профиля" , lv: "Profila garums" }, { et: "2750 mm, müüakse tüki kaupa", en: "2750 mm, sold per piece", ru: "2750 мм, продаётся поштучно" , lv: "2750 mm, pārdod gabalos" }],
      [{ et: "Mehaaniline tugevus", en: "Mechanical strength", ru: "Механическая прочность" , lv: "Mehāniskā stiprība" }, { et: "40–120 kg koormuspunkti kohta", en: "40–120 kg per load point", ru: "40–120 кг на точку нагрузки" , lv: "40–120 kg uz slodzes punktu" }],
    ],
    certs: [{ et: "Konsoolide toimivusdeklaratsioon (DoP)", en: "Declaration of performance for brackets (DoP)", ru: "Декларация характеристик консолей (DoP)" , lv: "Konsoļu ekspluatācijas īpašību deklarācija (DoP)" }, material],
    docs: [
      { label: { et: "Tehniline leht (ENG)", en: "Data sheet (ENG)", ru: "Технический лист (ENG)" , lv: "Tehnisko datu lapa (ENG)" }, url: S + "Technical_datasheet_M-Frame_ENG.pdf" },
      { label: { et: "DoP M FRAME kinnitused (LT)", en: "DoP M FRAME brackets (LT)", ru: "DoP консоли M FRAME (LT)" , lv: "M FRAME konsoļu ekspluatācijas īpašību deklarācija (LT)" }, url: S + "DOP_M-Frame_Holder_LT.pdf" },
      catalogue,
    ],
    photos: [
      { src: mframeProfile.url, alt: { et: "M FRAME profiilid ja metallkonsoolid", en: "M FRAME profiles and metal brackets", ru: "Профили M FRAME и металлические консоли" , lv: "M FRAME profili un metāla konsolēs" } },
      { src: bracket.url, alt: { et: "M FRAME konsool kinnitatud profiilile aknaava servas", en: "M FRAME bracket fixed to a profile at the window opening edge", ru: "Консоль M FRAME, закреплённая на профиле у края оконного проёма" , lv: "M FRAME konsol, nostiprināta uz profila pie loga ailu malas" } },
    ],
    sourceUrl: "https://www.warmotech.com/et/mframeeng",
    suits: [
      { et: "Paks fassaadisoojustus (kuni 280 mm)", en: "Thick façade insulation (up to 280 mm)", ru: "Толстое утепление фасада (до 280 мм)" , lv: "Bieza fasādes siltumizolācija (līdz 280 mm)" },
      { et: "Korterelamute fassaadirenoveerimine", en: "Façade renovation of apartment blocks", ru: "Реновация фасадов многоквартирных домов" , lv: "Daudzdzīvokļu ēku fasāžu renovācija" },
      { et: "Kergemad aknad, mida tõstetakse kaugele välja", en: "Lighter windows moved far out", ru: "Более лёгкие окна с большим выносом" , lv: "Vieglāki logi ar lielu izvirzījumu" },
    ],
  },
];
export const getWarmotechProduct = (slug: string) => warmotechProducts.find((p) => p.slug === slug);
