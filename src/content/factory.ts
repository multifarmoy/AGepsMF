import type { BuiltLang } from "./content";

/**
 * /factory page copy. Only facts already published on the site are used
 * (Maardu, Tiigi 1; EPS production since the 1990s; Finnfoam Group; batch lab
 * checks; verified EPD; offcut return). Exact years stay out until Estplast confirms them.
 */
export const factoryNav: Record<BuiltLang, { label: string; items: { label: string; desc: string }[] }> & { lv: { label: string; items: { label: string; desc: string }[] } } = {
  et: { label: "Ettevõttest", items: [{ label: "Tehas", desc: "Lugu, ajalugu, visioon ja tulevik" }, { label: "Kontakt", desc: "Meeskond ja kontaktid" }] },
  en: { label: "Company", items: [{ label: "Factory", desc: "Story, history, vision and future" }, { label: "Contact", desc: "Team and contacts" }] },
  ru: { label: "О компании", items: [{ label: "Завод", desc: "История, видение и будущее" }, { label: "Контакты", desc: "Команда и контакты" }] },
  lv: { label: "Uzņēmums", items: [{ label: "Rūpnīca", desc: "Stāsts, vēsture, vīzija un nākotne" }, { label: "Kontakti", desc: "Komanda un kontakti" }] },
};

type Step = { k: string; t: string; b: string };
type FactoryCopy = {
  eyebrow: string; title: string; lede: string; facts: { k: string; v: string }[];
  story: { eyebrow: string; title: string; body: string[] };
  history: { eyebrow: string; title: string; items: Step[] };
  process: { eyebrow: string; title: string; lede: string; steps: Step[] };
  circular: { eyebrow: string; title: string; body: string; epd: string; guide: string };
  vision: { eyebrow: string; title: string; body: string; pillars: Step[] };
  cta: { title: string; body: string; primary: string; secondary: string };
};

export const factory: Record<BuiltLang, FactoryCopy> = {
  et: {
    eyebrow: "Ettevõttest · Tehas",
    title: "Tehas Maardus",
    lede: "Me ei vahenda — me toodame kohapeal. Estplast Tootmine OÜ toodab EPS-soojustusplaate Maardus juba üle 30 aasta.",
    facts: [{ k: "30+", v: "aastat EPS-tootmist" }, { k: "Maardu", v: "Tiigi 1 — tehas ja ladu" }, { k: "Finnfoam", v: "Grupi liige" }, { k: "EE · LV", v: "müügivõrk" }],
    story: {
      eyebrow: "Lugu",
      title: "Eesti vaht\u00ADpolüstüreenitehas",
      body: [
        "Estplast on Eesti EPS-soojustuse tootja, mis on alates üheksakümnendatest aastatest varustanud ehitajaid ja eraisikuid soojustusplaatidega. Kõik meie EPS-plaadid valmivad Maardu tehases.",
        "Kohalik tootmine tähendab lühikest tarneteed, kiiret vastust ja inimesi, kes tunnevad oma toodet. Iga partii kontrollitakse sertifitseeritud laboris enne, kui see objektile jõuab.",
        "Praegu oleme enamat kui plaaditootja: koos Finnfoami XPS-plaatide ja Warmotechi termoprofiilidega pakume soojustuslahendust kogu hoone välispiiretele — vundamendist katuseni.",
      ],
    },
    history: {
      eyebrow: "Ajalugu",
      title: "Kuidas me siia jõudsime",
      items: [
        { k: "1990-ndad", t: "Tootmine Maardus algab", b: "EPS-soojustusplaatide tootmine Maardus käivitub ja Estplast saab Eesti ehitajate kohalikuks tarnijaks." },
        { k: "Kasv", t: "Tootevalik laieneb", b: "Karkassist vundamendini: EPS 60-st kuni EPS 250-ni, Silver-seeria ja Perimeeter-plaadid niisketele konstruktsioonidele." },
        { k: "Finnfoam Group", t: "Põhjamaade kontserni osa", b: "Liitumine Finnfoam Group-iga annab ligipääsu Põhjamaade soojustuslahendustele ja Finnfoami XPS-tootevalikule." },
        { k: "EPD", t: "Verifitseeritud keskkonna­deklaratsioon", b: "Kolmanda osapoole verifitseeritud EPD katab kõik Maardu tehases toodetud EPS-plaadid." },
        { k: "Täna", t: "Kogu välispiirete soojustus ühest kohast", b: "Estplast EPS + Finnfoam XPS + Warmotech aknapaigaldusprofiilid — kogu hoone soojustus ühest kohast." },
      ],
    },
    process: {
      eyebrow: "Tootmine",
      title: "Graanulist plaadini",
      lede: "EPS-plaadi teekond Maardu tehases — iga samm on kontrollitud ja korratav.",
      steps: [
        { k: "01", t: "Eelpaisutus", b: "Polüstüreengraanulid paisutatakse auruga soovitud tiheduseni." },
        { k: "02", t: "Laagerdumine", b: "Paisutatud graanulid stabiliseeruvad silohoidlas." },
        { k: "03", t: "Plokivalu", b: "Graanulid vormitakse auruga suurteks EPS-plokkideks." },
        { k: "04", t: "Lõikamine", b: "Plokid lõigatakse kuumtraadiga plaatideks ja profiilideks." },
        { k: "05", t: "Kontroll ja pakkimine", b: "Partii läbib laborikontrolli, märgistatakse ja pakitakse tarneks." },
      ],
    },
    circular: {
      eyebrow: "Ringmajandus",
      title: "Puhas jääk tuleb tehasesse tagasi",
      body: "Puhtad EPS-i jäägid saab tuua Maardu tehasesse, suuremate koguste korral saab kokku leppida äraveo. Nii jõuab materjal uuesti tootmisse, mitte prügilasse.",
      epd: "Keskkonnadeklaratsioon (EPD)",
      guide: "Jääkide tagastamise juhend",
    },
    vision: {
      eyebrow: "Visioon ja tulevik",
      title: "Kohalik ekspert soojustuses",
      body: "Meie eesmärk nr 1 on, et Eesti rahva kodud oleks soojad ja mugavad.\nEesmärk nr 2 on, et Eesti ja Baltikumi ehitaja üldse saaks kogu hoone soojustuslahenduse ühest kohast — koos andmetega, mida projekteerija vajab.",
      pillars: [
        { k: "Arendame", t: "Tervikpakkumised", b: "EPS, XPS, PIR ja avatäidete paigaldusprofiilid ühes pakkumises ühelt tarnijalt = kindel kvaliteet ja effektiivne hinnastamine." },
        { k: "Toodame", t: "Kohalik tootmine", b: "Lühike tarnetee Maardust objektile ja kiire reageerimine hooaja tippudele." },
        { k: "Testime", t: "Andmed projekteerijale", b: "Sõlmejoonised, tootelehed ja keskkonnadeklaratsioon on avalikult kättesaadavad." },
      ],
    },
    cta: { title: "Tule tehasesse või küsi pakkumist", body: "Tiigi 1, 74117 Maardu. Müügimeeskond vastab teie päringule tööpäeviti.", primary: "Küsi pakkumist", secondary: "Meeskond ja kontaktid" },
  },
  en: {
    eyebrow: "Company · Factory",
    title: "Factory in Maardu",
    lede: "We don't broker — we manufacture locally. Estplast Tootmine OÜ has been producing EPS insulation boards in Maardu for over 30 years.",
    facts: [{ k: "30+", v: "years of EPS production" }, { k: "Maardu", v: "Tiigi 1 — factory and warehouse" }, { k: "Finnfoam", v: "Group member" }, { k: "EE · LV", v: "sales network" }],
    story: {
      eyebrow: "Story",
      title: "Estonia's expanded polystyrene factory",
      body: [
        "Estplast is an Estonian EPS insulation manufacturer that has supplied builders and homeowners with insulation boards since the 1990s. Every Estplast EPS board is made at the Maardu factory.",
        "Local production means short delivery routes, fast answers and people who know their product. Every batch is checked in a certified laboratory before it reaches the site.",
        "Today we are more than a board maker: together with Finnfoam XPS and Warmotech thermal profiles we supply the whole building envelope — from foundation to roof.",
      ],
    },
    history: {
      eyebrow: "History",
      title: "How we got here",
      items: [
        { k: "1990s", t: "Production starts in Maardu", b: "EPS insulation board production starts in Maardu and Estplast becomes a local supplier to Estonian builders." },
        { k: "Growth", t: "The range expands", b: "From frame to foundation: EPS 60 to EPS 250, the Silver series and Perimeter boards for damp structures." },
        { k: "Finnfoam Group", t: "Part of a Nordic group", b: "Joining Finnfoam Group brings access to Nordic insulation solutions and the Finnfoam XPS range." },
        { k: "EPD", t: "Verified environmental declaration", b: "A third-party verified EPD covers every EPS board produced at the Maardu factory." },
        { k: "Today", t: "The whole envelope from one place", b: "Estplast EPS + Finnfoam XPS + Warmotech thermal profiles — one contact for the whole building's insulation." },
      ],
    },
    process: {
      eyebrow: "Production",
      title: "From bead to board",
      lede: "An EPS board's journey through the Maardu factory — every step checked and repeatable.",
      steps: [
        { k: "01", t: "Pre-expansion", b: "Polystyrene beads are expanded with steam to the target density." },
        { k: "02", t: "Maturing", b: "Expanded beads stabilise in storage silos." },
        { k: "03", t: "Block moulding", b: "Beads are steam-moulded into large EPS blocks." },
        { k: "04", t: "Cutting", b: "Blocks are hot-wire cut into boards and profiles." },
        { k: "05", t: "Testing and packing", b: "Each batch is lab-tested, labelled and packed for delivery." },
      ],
    },
    circular: {
      eyebrow: "Circular economy",
      title: "Clean offcuts come back to the factory",
      body: "Clean EPS offcuts can be returned to the Maardu factory, or pickup can be arranged for larger volumes. The material goes back into production instead of landfill.",
      epd: "Environmental declaration (EPD)",
      guide: "Offcut return guide",
    },
    vision: {
      eyebrow: "Vision and future",
      title: "Your local insulation expert",
      body: "Our goal: builders in Estonia and Latvia get the whole building envelope from one place — with the data designers need.",
      pillars: [
        { k: "Develop", t: "Complete offers", b: "EPS, XPS and thermal profiles in one quote — fewer interfaces, fewer thermal bridges." },
        { k: "Produce", t: "Local manufacturing", b: "Short delivery from Maardu to site and quick response to seasonal peaks." },
        { k: "Test", t: "Data for designers", b: "Detail drawings, technical sheets and the environmental declaration openly available." },
      ],
    },
    cta: { title: "Visit the factory or request a quote", body: "Tiigi 1, 74117 Maardu, Estonia. Our sales team replies the same working day.", primary: "Request a quote", secondary: "Team and contacts" },
  },
  ru: {
    eyebrow: "О компании · Завод",
    title: "Завод в Маарду",
    lede: "Мы не перепродаём — мы производим на месте. Estplast Tootmine OÜ выпускает плиты EPS в Маарду уже более 30 лет.",
    facts: [{ k: "30+", v: "лет производства EPS" }, { k: "Маарду", v: "Tiigi 1 — завод и склад" }, { k: "Finnfoam", v: "участник группы" }, { k: "EE · LV", v: "сеть продаж" }],
    story: {
      eyebrow: "История",
      title: "Эстонский завод пенополистирола",
      body: [
        "Estplast — эстонский производитель утеплителя EPS, который с девяностых годов снабжает строителей и частных лиц утеплительными плитами. Все плиты EPS Estplast производятся на заводе в Маарду.",
        "Местное производство — это короткая доставка, быстрый ответ и люди, которые знают свой продукт. Каждая партия проверяется в сертифицированной лаборатории до отправки на объект.",
        "Сегодня мы больше, чем производитель плит: вместе с Finnfoam XPS и термопрофилями Warmotech мы предлагаем решение для всей тепловой оболочки здания — от фундамента до крыши.",
      ],
    },
    history: {
      eyebrow: "Хронология",
      title: "Как мы к этому пришли",
      items: [
        { k: "1990-е", t: "Начало производства в Маарду", b: "В Маарду запускается производство плит EPS, и Estplast становится местным поставщиком для строителей Эстонии." },
        { k: "Рост", t: "Ассортимент расширяется", b: "От каркаса до фундамента: от EPS 60 до EPS 250, серия Silver и плиты Perimeeter для влажных конструкций." },
        { k: "Finnfoam Group", t: "Часть северной группы", b: "Вхождение в Finnfoam Group открывает доступ к северным решениям по утеплению и ассортименту Finnfoam XPS." },
        { k: "EPD", t: "Верифицированная экодекларация", b: "Верифицированная третьей стороной EPD охватывает все плиты EPS, произведённые в Маарду." },
        { k: "Сегодня", t: "Вся оболочка из одних рук", b: "Estplast EPS + Finnfoam XPS + термопрофили Warmotech — один контакт для утепления всего здания." },
      ],
    },
    process: {
      eyebrow: "Производство",
      title: "От гранулы до плиты",
      lede: "Путь плиты EPS на заводе в Маарду — каждый шаг контролируется и повторяем.",
      steps: [
        { k: "01", t: "Предвспенивание", b: "Гранулы полистирола вспениваются паром до нужной плотности." },
        { k: "02", t: "Вызревание", b: "Вспененные гранулы стабилизируются в силосах." },
        { k: "03", t: "Формование блоков", b: "Гранулы формуются паром в большие блоки EPS." },
        { k: "04", t: "Резка", b: "Блоки режутся горячей струной на плиты и профили." },
        { k: "05", t: "Контроль и упаковка", b: "Партия проходит лабораторный контроль, маркируется и упаковывается." },
      ],
    },
    circular: {
      eyebrow: "Экономика замкнутого цикла",
      title: "Чистые обрезки возвращаются на завод",
      body: "Чистые обрезки EPS можно вернуть на завод в Маарду, а для больших объёмов договориться о вывозе. Материал снова идёт в производство, а не на свалку.",
      epd: "Экологическая декларация (EPD)",
      guide: "Инструкция по возврату обрезков",
    },
    vision: {
      eyebrow: "Видение и будущее",
      title: "Местный эксперт по утеплению",
      body: "Наша цель — чтобы строитель в Эстонии и Латвии получал решение для всей тепловой оболочки здания из одних рук, вместе с данными для проектировщика.",
      pillars: [
        { k: "Разрабатываем", t: "Комплексные предложения", b: "EPS, XPS и термопрофили в одном предложении — меньше стыков и мостиков холода." },
        { k: "Производим", t: "Местное производство", b: "Короткая доставка из Маарду на объект и быстрая реакция на сезонные пики." },
        { k: "Тестируем", t: "Данные для проектировщика", b: "Узловые чертежи, технические листы и экодекларация в открытом доступе." },
      ],
    },
    cta: { title: "Приезжайте на завод или запросите предложение", body: "Tiigi 1, 74117 Маарду. Отдел продаж отвечает в тот же рабочий день.", primary: "Запросить предложение", secondary: "Команда и контакты" },
  },
};
