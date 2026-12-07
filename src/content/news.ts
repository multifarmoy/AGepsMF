import type { BuiltLang } from "./content";
import { linkedinPosts } from "./linkedin-posts";

export type NewsTag = "uudis" | "artikkel" | "juhend";

export type NewsArticle = {
  slug: string;
  date: string; // ISO
  tag: NewsTag;
  image?: string;
  /** Optional PDF attachment — mirrors how Estplast publishes today. */
  pdf?: { label: Record<BuiltLang, string>; href: string };
  title: Record<BuiltLang, string>;
  excerpt: Record<BuiltLang, string>;
  /** Plain paragraphs, rendered in order. */
  body: Record<BuiltLang, string[]>;
  /** Original LinkedIn post, when the entry was copied from LinkedIn. */
  linkedin?: string;
};

export const newsLabels: Record<
  BuiltLang,
  {
    eyebrow: string;
    title: string;
    lede: string;
    readMore: string;
    back: string;
    attachment: string;
    tags: Record<NewsTag, string>;
    empty: string;
  }
> = {
  et: {
    eyebrow: "Uudised ja artiklid",
    title: "Mis Estplastis toimub",
    lede: "Tootenovused, tehnilised artiklid ja juhendmaterjalid — kõik ühes kohas, ilma PDF-e otsimata.",
    readMore: "Loe edasi",
    back: "Tagasi uudiste juurde",
    attachment: "Lisatud fail",
    tags: { uudis: "Uudis", artikkel: "Artikkel", juhend: "Juhend" },
    empty: "Uudiseid pole veel lisatud.",
  },
  en: {
    eyebrow: "News and articles",
    title: "What's happening at Estplast",
    lede: "Product news, technical articles and guides — all in one place, no PDF hunting.",
    readMore: "Read more",
    back: "Back to news",
    attachment: "Attached file",
    tags: { uudis: "News", artikkel: "Article", juhend: "Guide" },
    empty: "No news published yet.",
  },
  ru: {
    eyebrow: "Новости и статьи",
    title: "Что происходит в Estplast",
    lede: "Новости продукции, технические статьи и руководства — всё в одном месте, без поиска PDF-файлов.",
    readMore: "Читать далее",
    back: "Назад к новостям",
    attachment: "Прикреплённый файл",
    tags: { uudis: "Новость", artikkel: "Статья", juhend: "Руководство" },
    empty: "Новостей пока нет.",
  },
};

export const news: NewsArticle[] = [
  ...linkedinPosts,
  {
    slug: "ff-floor-eps-100s-plaatvundament",
    date: "2026-06-12",
    tag: "uudis",
    image: "https://estplast.ee/wp-content/uploads/2021/04/ff.jpg",
    title: {
      et: "FF-Floor EPS 100S — plaatvundamendi terviklahendus nüüd laos",
      en: "FF-Floor EPS 100S — the complete slab foundation system is now in stock",
      ru: "FF-Floor EPS 100S — комплексное решение для плитного фундамента уже на складе",
    },
    excerpt: {
      et: "Uus komplekt ühendab EPS 100S põrandaplaadi ja Finnfoami L-ploki LBS — vundament ja põrand ühest tarnest.",
      en: "The new set combines the EPS 100S floor panel with the Finnfoam L-block LBS — foundation and floor from a single delivery.",
      ru: "Новый комплект объединяет плиту пола EPS 100S и L-блок Finnfoam LBS — фундамент и пол одной поставкой.",
    },
    body: {
      et: [
        "Plaatvundamendi ehitamine on seni tähendanud mitme tarnija materjalide kokkusobitamist. FF-Floor EPS 100S lahendus koondab põrandasoojustuse ja perimeetri L-ploki ühte komplekti, mis tarnitakse objektile ühe koormaga.",
        "Komplekt on mõõdetud tüüpiliste Eesti eramute järgi ja arvestab kehtivate energiatõhususe miinimumnõuetega. Survetugevus vastab EPS 100 klassile, mis on piisav elamu põrandakonstruktsioonile ka põrandakütte korral.",
        "Projekteerijatele saadame lõikejoonised DWG- ja PDF-formaadis. Küsi pakkumist müügiosakonnast.",
      ],
      en: [
        "Building a slab foundation has meant matching materials from several suppliers. The FF-Floor EPS 100S solution brings floor insulation and the perimeter L-block into one set, delivered to site in a single load.",
        "The set is dimensioned for typical Estonian detached houses and accounts for current minimum energy efficiency requirements. Compressive strength matches the EPS 100 class, which is sufficient for residential floor structures, including underfloor heating.",
        "We send section drawings to designers in DWG and PDF format. Ask our sales team for a quote.",
      ],
      ru: [
        "Строительство плитного фундамента до сих пор означало подбор материалов у нескольких поставщиков. Решение FF-Floor EPS 100S объединяет утепление пола и периметральный L-блок в один комплект, доставляемый на объект одной машиной.",
        "Комплект рассчитан на типовые эстонские частные дома и учитывает действующие минимальные требования по энергоэффективности. Прочность на сжатие соответствует классу EPS 100, чего достаточно для конструкции пола жилого дома, в том числе с тёплым полом.",
        "Проектировщикам мы отправляем разрезы в форматах DWG и PDF. Запросите предложение в отделе продаж.",
      ],
    },
  },
  {
    slug: "grafiit-eps-mida-tahendab-silver",
    date: "2026-04-03",
    tag: "artikkel",
    image: "https://estplast.ee/wp-content/uploads/2021/02/EPS-60-Silver.jpg",
    title: {
      et: "Mida tähendab „Silver“ ja miks grafiit-EPS soojustab paremini",
      en: "What \u201cSilver\u201d means and why graphite EPS insulates better",
      ru: "Что означает «Silver» и почему графитовый EPS утепляет лучше",
    },
    excerpt: {
      et: "Grafiidilisand vähendab soojuskiirgust läbi materjali. Praktikas tähendab see kuni 20% paremat soojusjuhtivust sama paksuse juures.",
      en: "The graphite additive reduces radiant heat transfer through the material — up to 20% better thermal conductivity at the same thickness.",
      ru: "Графитовая добавка снижает лучистый теплоперенос через материал — до 20% лучшая теплопроводность при той же толщине.",
    },
    body: {
      et: [
        "Tavalise valge EPS-i soojusjuhtivus jääb tüüpiliselt vahemikku 0,036–0,038 W/(m·K). Grafiidiga rikastatud plaatidel, mida turul tuntakse Silver-seeriana, langeb see kuni 0,031 W/(m·K)-ni.",
        "Erinevus tuleb kiirgusest. Valge polüstüreen laseb infrapunakiirgusel läbida kärgstruktuuri; grafiidiosakesed peegeldavad ja neelavad selle kiirguse. Materjali koostis ja tugevusklass jäävad samaks.",
        "Praktiline järeldus: kui fassaadil on paksusepiirang — näiteks olemasoleva räästa või akna paigaldussügavuse tõttu — annab Silver sama U-väärtuse õhema plaadiga. Renoveerimisel on see sageli otsustav.",
        "Tähelepanu paigaldusel: grafiitplaat kuumeneb otsese päikese käes rohkem kui valge. Suvel tuleb fassaadipind katta või paigaldada varjus, et vältida plaadi kaardumist enne krohvimist.",
      ],
      en: [
        "Ordinary white EPS typically has a thermal conductivity of 0.036–0.038 W/(m·K). Graphite-enhanced panels, known on the market as the Silver series, drop to as low as 0.031 W/(m·K).",
        "The difference comes from radiation. White polystyrene lets infrared radiation pass through the cell structure; graphite particles reflect and absorb it. The material composition and strength class stay the same.",
        "The practical conclusion: when the façade has a thickness limit — because of an existing eave or window installation depth — Silver delivers the same U-value with a thinner panel. In renovation this is often decisive.",
        "A note on installation: graphite panels heat up more in direct sunlight than white ones. In summer the façade should be covered or installed in shade to avoid bowing before plastering.",
      ],
      ru: [
        "Обычный белый EPS обычно имеет теплопроводность 0,036–0,038 Вт/(м·К). У плит с графитом, известных на рынке как серия Silver, она снижается до 0,031 Вт/(м·К).",
        "Разница обусловлена излучением. Белый полистирол пропускает инфракрасное излучение через ячеистую структуру; частицы графита отражают и поглощают его. Состав материала и класс прочности остаются прежними.",
        "Практический вывод: если у фасада есть ограничение по толщине — из-за существующего свеса или глубины установки окна — Silver даёт тот же показатель U при меньшей толщине плиты. При реновации это часто решающий фактор.",
        "Важно при монтаже: графитовая плита нагревается на прямом солнце сильнее белой. Летом фасад следует укрывать или монтировать в тени, чтобы избежать коробления плиты до оштукатуривания.",
      ],
    },
  },
  {
    slug: "keskkonnadeklaratsioon-epd-2026",
    date: "2026-02-18",
    tag: "uudis",
    pdf: {
      label: {
        et: "Keskkonnadeklaratsioon (EPD)",
        en: "Environmental Product Declaration (EPD)",
        ru: "Экологическая декларация продукта (EPD)",
      },
      href: "/kasulikku/keskkonnadeklaratsioon",
    },
    title: {
      et: "Uuendatud keskkonna­deklaratsioon (EPD) on avaldatud",
      en: "Updated Environmental Product Declaration (EPD) published",
      ru: "Опубликована обновлённая экологическая декларация (EPD)",
    },
    excerpt: {
      et: "EPD katab kogu EPS-tootevaliku ja on nõutav dokument avalikel hangetel ning LEED/BREEAM-projektides.",
      en: "The EPD covers the full EPS range and is a required document in public procurement and LEED/BREEAM projects.",
      ru: "EPD охватывает весь ассортимент EPS и является обязательным документом на госзакупках и в проектах LEED/BREEAM.",
    },
    body: {
      et: [
        "Keskkonnatoodete deklaratsioon (EPD) kirjeldab toote keskkonnamõju kogu elutsükli ulatuses — toorainest tootmise, transpordi ja kasutuse kaudu jäätmekäitluseni.",
        "Üha rohkem avalikke hankeid ja suurprojekte nõuab EPD-d pakkumuse osana. Meie deklaratsioon on kolmanda osapoole verifitseeritud ja katab kõik Maardu tehases toodetud EPS-plaadid.",
        "Dokument on allalaadimiseks lisatud selle uudise juurde.",
      ],
      en: [
        "An Environmental Product Declaration (EPD) describes a product's environmental impact across its full life cycle — from raw material through production, transport and use to waste handling.",
        "More and more public tenders and large projects require an EPD as part of the bid. Our declaration is third-party verified and covers every EPS panel produced at the Maardu factory.",
        "The document is attached to this news item for download.",
      ],
      ru: [
        "Экологическая декларация продукта (EPD) описывает воздействие продукта на окружающую среду на протяжении всего жизненного цикла — от сырья через производство, транспорт и эксплуатацию до обращения с отходами.",
        "Всё больше госзакупок и крупных проектов требуют EPD в составе предложения. Наша декларация верифицирована третьей стороной и охватывает все плиты EPS, произведённые на заводе в Маарду.",
        "Документ прикреплён к этой новости для скачивания.",
      ],
    },
  },
  {
    slug: "soojustuse-paksus-kliimavoondi-jargi",
    date: "2025-11-27",
    tag: "juhend",
    image: "https://estplast.ee/wp-content/uploads/2021/02/EPS-100.jpg",
    title: {
      et: "Kui paks soojustus Eesti kliimas tegelikult vaja on",
      en: "How thick the insulation actually needs to be in the Estonian climate",
      ru: "Какая толщина утепления действительно нужна в эстонском климате",
    },
    excerpt: {
      et: "Lühike praktiline juhend paksuse valikuks välisseinal, katusel ja põrandal — koos tüüpiliste U-väärtustega.",
      en: "A short practical guide to choosing thickness for walls, roofs and floors — with typical U-values.",
      ru: "Краткое практическое руководство по выбору толщины для стен, крыш и полов — с типичными значениями U.",
    },
    body: {
      et: [
        "Energiatõhususe miinimumnõuded seavad piirmäärad hoone kui terviku energiakasutusele, mitte üksikule tarindile. Praktikas kujuneb siiski välja üsna selge paksusevahemik, mida projekteerijad kasutavad.",
        "Välissein, krohvitav fassaad: 150–200 mm EPS 60 Fassaad annab U-väärtuse ligikaudu 0,20–0,15 W/(m²·K). Silver-plaadiga saab sama tulemuse 20–30 mm õhemalt.",
        "Katus: 250–300 mm on tänane norm. Katusel on soojustus odavaim energiasääst, sest paksuse lisamine ei mõjuta fassaadidetaile.",
        "Pinnasel põrand: 150–200 mm EPS 100. Põrandakütte korral tasub valida ülemine ots — küte töötab siis madalamal temperatuuril.",
        "Vundamendi perimeeter: 100 mm EPS 120–200 Perimeeter külmumissügavuseni. Siin loeb survetugevus rohkem kui paksus.",
      ],
      en: [
        "Minimum energy efficiency requirements set limits for the building as a whole, not for a single structure. In practice, though, a fairly clear thickness range has settled in among designers.",
        "External wall, plastered façade: 150–200 mm of EPS 60 Façade gives a U-value of roughly 0.20–0.15 W/(m²·K). A Silver panel reaches the same result 20–30 mm thinner.",
        "Roof: 250–300 mm is today's norm. The roof is where insulation is the cheapest energy saving, because added thickness does not affect façade details.",
        "Floor on ground: 150–200 mm of EPS 100. With underfloor heating, choose the upper end — the heating then runs at a lower temperature.",
        "Foundation perimeter: 100 mm of EPS 120–200 Perimeter down to frost depth. Here compressive strength matters more than thickness.",
      ],
      ru: [
        "Минимальные требования по энергоэффективности устанавливают пределы для здания в целом, а не для отдельной конструкции. Но на практике у проектировщиков сложился довольно чёткий диапазон толщин.",
        "Наружная стена, штукатурный фасад: 150–200 мм EPS 60 Фасад дают показатель U примерно 0,20–0,15 Вт/(м²·К). С плитой Silver тот же результат достигается на 20–30 мм тоньше.",
        "Крыша: 250–300 мм — сегодняшняя норма. На крыше утепление даёт самую дешёвую экономию энергии, так как увеличение толщины не влияет на детали фасада.",
        "Пол по грунту: 150–200 мм EPS 100. При тёплом поле стоит выбрать верхнюю границу — отопление тогда работает при более низкой температуре.",
        "Периметр фундамента: 100 мм EPS 120–200 Perimeter до глубины промерзания. Здесь прочность на сжатие важнее толщины.",
      ],
    },
  },
  {
    slug: "jaakide-kogumise-juhend",
    date: "2025-11-05",
    tag: "juhend",
    pdf: {
      label: {
        et: "Jääkide kogumise juhend (PDF)",
        en: "Waste collection guide (PDF)",
        ru: "Руководство по сбору отходов (PDF)",
      },
      href: "/images/kasulikku/Jaakide-kogumise-juhend.pdf",
    },
    title: {
      et: "EPS-jääkide kogumine objektil — juhend paigaldajale",
      en: "Collecting EPS offcuts on site — a guide for installers",
      ru: "Сбор обрезков EPS на объекте — руководство для монтажников",
    },
    excerpt: {
      et: "Puhas EPS-jääk on täielikult ringlussevõetav. Juhend kirjeldab, kuidas jääk objektil koguda ja meile tagastada.",
      en: "Clean EPS offcuts are fully recyclable. The guide explains how to collect them on site and return them to us.",
      ru: "Чистые обрезки EPS полностью перерабатываются. Руководство описывает, как собирать их на объекте и возвращать нам.",
    },
    body: {
      et: [
        "EPS koosneb 98% ulatuses õhust ja 2% polüstüreenist. Puhtal kujul on see materjal täielikult ringlussevõetav ja läheb tagasi tootmisse.",
        "Objektil on oluline hoida jääk puhtana: ilma krohvi, liimi, pinnase ja ehitusprahita. Segunenud jääk läheb olmejäätmete hulka ja ringlust ei toimu.",
        "Kogutud jäägi saab tagastada Maardu tehasesse või kokku leppida äraveo suuremate koguste korral. Täpsed juhised on lisatud PDF-failis.",
      ],
      en: [
        "EPS is 98% air and 2% polystyrene. In clean form the material is fully recyclable and goes back into production.",
        "On site the key is keeping offcuts clean: free of plaster, adhesive, soil and construction debris. Mixed waste ends up as municipal waste and is not recycled.",
        "Collected offcuts can be returned to the Maardu factory, or pickup can be arranged for larger volumes. Exact instructions are in the attached PDF.",
      ],
      ru: [
        "EPS на 98% состоит из воздуха и на 2% из полистирола. В чистом виде материал полностью перерабатывается и возвращается в производство.",
        "На объекте важно сохранять обрезки чистыми: без штукатурки, клея, грунта и строительного мусора. Смешанные отходы попадают в бытовой мусор и не перерабатываются.",
        "Собранные обрезки можно вернуть на завод в Маарду или согласовать вывоз при больших объёмах. Точные указания — в прикреплённом PDF.",
      ],
    },
  },
  {
    slug: "warmotech-termoprofiilid-eestis",
    date: "2025-09-16",
    tag: "uudis",
    image: "https://estplast.ee/wp-content/uploads/2021/02/EPS-80.jpg",
    title: {
      et: "Warmotechi termoprofiilid on nüüd Eestis laost saadaval",
      en: "Warmotech thermal profiles are now available from stock in Estonia",
      ru: "Термопрофили Warmotech теперь доступны со склада в Эстонии",
    },
    excerpt: {
      et: "Akna- ja uksepaigalduse termoprofiilid vähendavad külmasilda avatäite ümber ning kiirendavad paigaldust.",
      en: "Thermal profiles for window and door installation reduce thermal bridging around openings and speed up installation.",
      ru: "Термопрофили для монтажа окон и дверей снижают мостики холода вокруг проёмов и ускоряют монтаж.",
    },
    body: {
      et: [
        "Avatäidete ümbrus on tüüpilise hoone suurim külmasilla allikas. Warmotechi profiilid loovad akna raami ja soojustuskihi vahele katkematu soojustatud ülemineku.",
        "Profiilid sobivad nii uusehitusele kui renoveerimisele ning võimaldavad paigaldada akna soojustuse tasapinda ilma eraldi puitraami ehitamiseta.",
        "Müügi ja tehnilise nõu osas võtke ühendust Kert Prantsiga.",
      ],
      en: [
        "The area around openings is the largest source of thermal bridging in a typical building. Warmotech profiles create an unbroken insulated transition between the window frame and the insulation layer.",
        "The profiles suit both new builds and renovations, and allow the window to be installed in the insulation plane without building a separate timber frame.",
        "For sales and technical advice, contact Kert Prants.",
      ],
      ru: [
        "Зона вокруг проёмов — крупнейший источник мостиков холода в типичном здании. Профили Warmotech создают непрерывный утеплённый переход между рамой окна и слоем утепления.",
        "Профили подходят как для нового строительства, так и для реновации, и позволяют установить окно в плоскости утепления без отдельной деревянной рамы.",
        "По вопросам продаж и технических консультаций обращайтесь к Kert Prants.",
      ],
    },
  },
];

export function getArticle(slug: string) {
  return news.find((n) => n.slug === slug);
}

export function formatDate(iso: string, lang: BuiltLang) {
  const locale = lang === "et" ? "et-EE" : lang === "ru" ? "ru-RU" : "en-GB";
  return new Date(iso).toLocaleDateString(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
