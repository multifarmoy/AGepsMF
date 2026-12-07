import type { NewsArticle } from "./news";
const foundationImage = { url: "/assets/estplast-vundamendi-soojustamine.jpg" } as const;
/**
 * Posts copied from the public Estplast LinkedIn company page (guest view).
 * Images use local files or hosted asset pointers because LinkedIn media links expire.
 * LinkedIn posts have no headline — titles below are editorial.
 */
export const LINKEDIN_COMPANY_URL = "https://www.linkedin.com/company/estplasttootmine/";

export const linkedinPosts: NewsArticle[] = [
  {
    slug: "vundamendi-isoleerimine-eps-200-perimeeter-pluss",
    date: "2026-11-30",
    tag: "artikkel",
    image: foundationImage.url,
    linkedin: "https://www.linkedin.com/posts/estplasttootmine_estplast-meiegakaeslmeihakka-vundament-activity-7533060073418289152-Cl6b",
    title: {
      et: "Vundamendi isoleerimine: EPS 200 Perimeeter Pluss",
      en: "Foundation insulation: EPS 200 Perimeeter Pluss",
      ru: "Утепление фундамента: EPS 200 Perimeeter Pluss",
    },
    excerpt: {
      et: "Vundamendi isoleerimiseks sobivad suurema survetugevusega EPS-plaadid. Estplasti valikust sobib EPS 200 Perimeeter Pluss.",
      en: "Foundation insulation calls for EPS boards with higher compressive strength. Estplast offers EPS 200 Perimeeter Pluss for this purpose.",
      ru: "Для утепления фундамента подходят плиты EPS с повышенной прочностью на сжатие. В ассортименте Estplast для этого есть EPS 200 Perimeeter Pluss.",
    },
    body: {
      et: [
        "Vundamendi🏠isoleerimiseks sobivad suurema survetugevusega EPS-plaadid alates 120 kPa.",
        "Väga niiske pinnase ning sügavate ja keldriga vundamentide puhul peaks kasutama võimalikult suure survetugevusega EPS-plaate või siis hoopis XPS-i, mis on väga tiheda struktuuri ja hea survetugevusega. Oluline on, et materjalide veeimavus ei oleks suurem kui 1-2%.",
        "Estplasti valikust sobib vundamentide rajamiseks EPS 200 Perimeeter Pluss, mis on väga hea koormustaluvusega. Seda saab kasutada vundamentide, alusmüüride, soklite, keldri sise- ja välisseinte isoleerimiseks, külmakergete vältimiseks, torustike rajamisel.",
        "🌐Vt ka: estplast.ee",
        "#estplast #meiegakülmeihakka #vundament",
      ],
      en: [
        "EPS boards with higher compressive strength, starting from 120 kPa, are suitable for foundation🏠insulation.",
        "For very wet soil and deep foundations or foundations with basements, use EPS boards with the highest possible compressive strength, or XPS, which has a very dense structure and good compressive strength. It is important that the materials’ water absorption does not exceed 1–2%.",
        "Estplast’s EPS 200 Perimeeter Pluss is suitable for foundation construction and offers very good load-bearing capacity. It can be used to insulate foundations, foundation walls, plinths, and internal and external basement walls, to prevent frost heave, and when laying pipelines.",
        "🌐See also: estplast.ee",
        "#estplast #meiegakülmeihakka #vundament",
      ],
      ru: [
        "Для утепления фундамента🏠подходят плиты EPS с повышенной прочностью на сжатие — от 120 кПа.",
        "При очень влажном грунте, глубоких фундаментах и фундаментах с подвалом следует использовать плиты EPS с максимально высокой прочностью на сжатие или XPS, который имеет очень плотную структуру и хорошую прочность на сжатие. Важно, чтобы водопоглощение материалов не превышало 1–2%.",
        "Для устройства фундаментов из ассортимента Estplast подходит EPS 200 Perimeeter Pluss с очень хорошей несущей способностью. Его можно использовать для утепления фундаментов, фундаментных стен, цоколей, внутренних и наружных стен подвала, предотвращения морозного пучения и при прокладке трубопроводов.",
        "🌐См. также: estplast.ee",
        "#estplast #meiegakülmeihakka #vundament",
      ],
    },
  },
  {
    slug: "warmotech-termoprofiilid-taaskasutatud-polueuretaan",
    date: "2026-11-23",
    tag: "uudis",
    image: "/images/uudised/li-warmotech-taaskasutatud.jpg",
    linkedin:
      "https://www.linkedin.com/posts/estplasttootmine_estplast-warmotech-activity-7530526532298215425-Ro5q",
    title: {
      et: "WARMOTECH termoprofiilid on taaskasutatud polüuretaanist",
      en: "WARMOTECH thermal profiles are made from recycled polyurethane",
      ru: "Термопрофили WARMOTECH изготовлены из переработанного полиуретана",
    },
    excerpt: {
      et: "Materjal ei pehki, ei sisalda mürgiseid aineid ja hoiab akna soojustuskihis soojalt paigas.",
      en: "The material does not rot, contains no toxic substances and keeps windows fixed warmly in the insulation layer.",
      ru: "Материал не гниёт, не содержит токсичных веществ и позволяет тепло закрепить окно в слое утеплителя.",
    },
    body: {
      et: [
        "WARMOTECH termoprofiilid on valmistatud taaskasutatud polüuretaanist. Materjal ei pehki, ei sisalda mürgiseid aineid ning selles ei kasva mikroorganismid.",
        "Materjalil on head soojusisolatsiooni omadused, kõrge tihedus ja mehaaniline tugevus. Tuletundlikkuse klass on D ja veeimavus väga madal.",
        "See võimaldab paigaldada erinevad avatäited soojusisolatsiooni kihti ja tagab maksimaalselt soojapidava paigaldise.",
        "Vaata lisa: warmotech.com/et.",
      ],
      en: [
        "WARMOTECH thermal profiles are made from recycled polyurethane. The material does not rot, contains no toxic substances and does not support the growth of microorganisms.",
        "It insulates well and has high density and mechanical strength. Its reaction-to-fire class is D and its water absorption is very low.",
        "This makes it possible to install windows and doors within the insulation layer and achieve the warmest possible installation.",
        "See more: warmotech.com/et.",
      ],
      ru: [
        "Термопрофили WARMOTECH изготовлены из переработанного полиуретана. Материал не гниёт, не содержит токсичных веществ, в нём не размножаются микроорганизмы.",
        "Он хорошо теплоизолирует, обладает высокой плотностью и механической прочностью. Класс пожарной реакции — D, водопоглощение очень низкое.",
        "Это позволяет монтировать окна и двери в слое утеплителя и получить максимально тёплый монтаж.",
        "Подробнее: warmotech.com/et.",
      ],
    },
  },
  {
    slug: "vundamendi-soojustamine-kulmumispiirini",
    date: "2026-11-20",
    tag: "artikkel",
    image: "/images/uudised/li-vundament-kulmumispiir.jpg",
    linkedin:
      "https://www.linkedin.com/posts/estplasttootmine_parim-viis-vundamendi-soojustamiseks-on-activity-7529444235515965440-_TAL",
    title: {
      et: "Vundament tuleb soojustada külmumispiirini",
      en: "Insulate the foundation down to frost depth",
      ru: "Фундамент нужно утеплять до глубины промерзания",
    },
    excerpt: {
      et: "Madalvundamendi ümber on vaja horisontaalset külmatõkketsooni, mis takistab külma liikumist vundamendi alla.",
      en: "A shallow foundation needs a horizontal frost-protection zone around its perimeter to keep frost from reaching beneath it.",
      ru: "Вокруг мелкозаглублённого фундамента нужна горизонтальная зона защиты от промерзания, чтобы холод не проникал под фундамент.",
    },
    body: {
      et: [
        "Parim viis vundamendi soojustamiseks on katta vundament külmumispiirini isolatsiooniplaatidega.",
        "Jälgida tuleb projektis kirjeldatud kihtide lahendust, sest arvestama peab sadevete, pinnase koormuse, nihete, külmumise ja sulamisega.",
        "Madalvundamendi puhul tuleb luua ümber perimeetri horisontaalne külmatõkketsoon, mis aitab takistada külma liikumist vundamendi alla.",
        "Vaata Estplasti vundamendiplaatide valikut tootelehelt.",
      ],
      en: [
        "The best way to insulate a foundation is to cover it with insulation boards down to frost depth.",
        "Follow the layer build-up given in the design, because rainwater, soil loads, movement, freezing and thawing all have to be taken into account.",
        "For a shallow foundation, create a horizontal frost-protection zone around the perimeter to help stop frost from moving under the foundation.",
        "See Estplast's foundation boards on the products page.",
      ],
      ru: [
        "Лучший способ утеплить фундамент — покрыть его теплоизоляционными плитами до глубины промерзания.",
        "Следуйте решению слоёв, указанному в проекте: нужно учитывать осадки, нагрузку грунта, смещения, промерзание и оттаивание.",
        "Для мелкозаглублённого фундамента по периметру создают горизонтальную зону защиты от промерзания, которая не даёт холоду проникать под фундамент.",
        "Плиты Estplast для фундамента смотрите на странице продукции.",
      ],
    },
  },
  {
    slug: "termoraamid-aknasolme-kulmasillad",
    date: "2026-11-11",
    tag: "uudis",
    image: "/images/uudised/li-termoraamid-aknasolm.jpg",
    linkedin:
      "https://www.linkedin.com/posts/estplasttootmine_estplast-meiegak%C3%BClmeihakka-activity-7526269715128721408-XX_0",
    title: {
      et: "Termoraamid vähendavad aknasõlme külmasildu",
      en: "Thermal frames reduce thermal bridges at window joints",
      ru: "Терморамы уменьшают мостики холода в оконном узле",
    },
    excerpt: {
      et: "Suur osa õhuleketest ja soojakadudest tekib akna- ja ukseraamide deformatsioonivuukides.",
      en: "Much of a building's air leakage and heat loss happens through the movement joints around window and door frames.",
      ru: "Значительная часть утечек воздуха и теплопотерь происходит через деформационные швы оконных и дверных рам.",
    },
    body: {
      et: [
        "Suur osa õhuleketest ja soojakadudest leiab aset läbi akna- või ukseraamide deformatsioonivuukide.",
        "Aknasõlme projekteerimisel on peamiseks väljakutseks külmasildade vältimine või minimeerimine.",
        "Soojusisolatsiooni ja õhutihedust on avatäidete perimeetris oluliselt lihtsam tagada, kui kasutada termoraame.",
        "Estplast on WARMOTECH termoraamide esindaja Eestis. Küsi nõu ja vaata lisa: warmotech.com/et.",
      ],
      en: [
        "A large share of air leakage and heat loss occurs through the movement joints around window and door frames.",
        "When designing a window joint, the main challenge is to avoid or minimise thermal bridges.",
        "Insulation and airtightness around the perimeter of openings are much easier to achieve with thermal frames.",
        "Estplast represents WARMOTECH thermal frames in Estonia. Ask us for advice and see more at warmotech.com/et.",
      ],
      ru: [
        "Значительная часть утечек воздуха и теплопотерь происходит через деформационные швы оконных и дверных рам.",
        "Главная задача при проектировании оконного узла — избежать мостиков холода или свести их к минимуму.",
        "Теплоизоляцию и герметичность по периметру проёмов гораздо проще обеспечить с помощью терморам.",
        "Estplast — представитель терморам WARMOTECH в Эстонии. Обращайтесь за консультацией и смотрите подробнее на warmotech.com/et.",
      ],
    },
  },
  {
    slug: "vundamendi-soojustamine-eps-xps",
    date: "2026-11-02",
    tag: "artikkel",
    image: "/images/uudised/li-vundament.jpg",
    linkedin:
      "https://www.linkedin.com/posts/estplasttootmine_estplast-meiegak%C3%BClmeihakka-isolatsioon-activity-7522918370938363904-7LPi",
    title: {
      et: "Isoleerimata vundament on üks suurimaid külmasildu",
      en: "An uninsulated foundation is one of the biggest thermal bridges",
      ru: "Неутеплённый фундамент — один из крупнейших мостиков холода",
    },
    excerpt: {
      et: "EPS ja XPS on madala niiskusimavusega ja säilitavad soojapidavuse ka otseses kontaktis pinnasega.",
      en: "EPS and XPS absorb very little moisture and keep their insulating performance even in direct contact with soil.",
      ru: "EPS и XPS почти не впитывают влагу и сохраняют теплоизоляцию даже при прямом контакте с грунтом.",
    },
    body: {
      et: [
        "Isoleerimata vundament on üks suuremaid külmasildu hoones, põhjustades kondensaadi, hallituse ja niiskuskahjustuste teket vundamendipealsetes ruumides.",
        "Niiskuskindluse ja koormustaluvuse tagamisel tuleb arvestada ka sadevete, pinnase koormuste, nihete, külmumise ja sulamisega. Polümeerseid isolatsioonimaterjale võib kasutada otseses kontaktis pinnasega.",
        "EPS ja XPS on madala niiskusimavusega, säilitavad soojusisolatsiooni omadused ka keerulistes tingimustes ning on seega ainuvõimalikud materjalid antud kasutuskohas.",
        "Isegi pikaajaliselt vette uputatuna imavad polümeersed materjalid vett vaid mõne protsendi mahukaalust.",
      ],
      en: [
        "An uninsulated foundation is one of the largest thermal bridges in a building, causing condensation, mould and moisture damage in the rooms above.",
        "Moisture resistance and load-bearing capacity must account for rainwater, soil loads, movement, freezing and thawing. Polymer insulation can be used in direct contact with soil.",
        "EPS and XPS have low water absorption and keep their insulating properties in demanding conditions — which makes them the only suitable materials here.",
        "Even after long-term immersion, polymer materials absorb only a few per cent of water by volume.",
      ],
      ru: [
        "Неутеплённый фундамент — один из крупнейших мостиков холода в здании: он вызывает конденсат, плесень и повреждения от влаги в помещениях над ним.",
        "При обеспечении влагостойкости и несущей способности нужно учитывать осадки, нагрузки грунта, смещения, промерзание и оттаивание. Полимерные утеплители можно применять в прямом контакте с грунтом.",
        "EPS и XPS мало впитывают влагу и сохраняют теплоизоляционные свойства в сложных условиях — поэтому это единственно возможные материалы для такого применения.",
        "Даже при длительном погружении в воду полимерные материалы впитывают лишь несколько процентов воды по объёму.",
      ],
    },
  },
  {
    slug: "soojustusmaterjali-valik-eesti-kliimas",
    date: "2026-10-26",
    tag: "artikkel",
    image: "/images/uudised/li-kliima.jpg",
    linkedin:
      "https://www.linkedin.com/posts/estplasttootmine_estplast-meiegak%C3%BClmeihakka-eps-activity-7520378493302366208-r1aa",
    title: {
      et: "Soojustusmaterjali valik Eesti kliimas",
      en: "Choosing insulation for the Estonian climate",
      ru: "Выбор утеплителя для эстонского климата",
    },
    excerpt: {
      et: "Ühtlane ja soojapidav isolatsioon kogu hoone ulatuses — vundamendist katuseni.",
      en: "Even, well-performing insulation across the whole building — from foundation to roof.",
      ru: "Равномерная и тёплая изоляция по всему зданию — от фундамента до крыши.",
    },
    body: {
      et: [
        "Eesti kliimas, kus esineb suuri temperatuuri ja niiskuse kõikumisi, on väga tähtis valida kvaliteetsed, lihtsalt paigaldatavad ja vastupidavad soojustusmaterjalid.",
        "Mööda ei saa vaadata ka kuluefektiivsusest, sest lõppude lõpuks on kõikidel hoone kihtidel küljes hinnalipik. Soojustamise märksõnaks on ühtlane ja soojapidav isolatsioon kogu hoone ulatuses.",
        "Vaadates ehitist vundamendist katuseni, peab arvestama iga kasutuskoha eripära ning materjali soojusjuhtivusnäitajate, niiskuskindluse ja koormustaluvusega.",
        "Isolatsioonimaterjal jääb viimistluskihi all küll silmale nähtamatuks, kuid nii valitud materjalil kui ka paigalduskvaliteedil on märkimisväärne mõju hoone soojapidavusele kogu selle eluea vältel.",
      ],
      en: [
        "With large swings in temperature and humidity in Estonia, it is essential to choose quality insulation that is easy to install and durable.",
        "Cost efficiency matters too — every layer of a building has a price tag. The key is even, well-performing insulation throughout the building.",
        "From foundation to roof, each application has its own needs: thermal conductivity, moisture resistance and load-bearing capacity.",
        "Insulation disappears under the finish, but both the material and the installation quality affect the building's heat retention for its whole life.",
      ],
      ru: [
        "В эстонском климате с большими перепадами температуры и влажности важно выбирать качественные, простые в монтаже и долговечные утеплители.",
        "Нельзя забывать и об экономичности — у каждого слоя здания есть цена. Главное — равномерная и тёплая изоляция по всему зданию.",
        "От фундамента до крыши у каждого места применения свои требования: теплопроводность, влагостойкость и несущая способность.",
        "Утеплитель скрыт под отделкой, но и материал, и качество монтажа влияют на теплозащиту здания на протяжении всего срока службы.",
      ],
    },
  },
  {
    slug: "termoprofiilid-loevad-terviklahendused",
    date: "2026-10-19",
    tag: "uudis",
    image: "/images/uudised/li-termoprofiilid.jpg",
    linkedin:
      "https://www.linkedin.com/posts/estplasttootmine_estplast-meiegak%C3%BClmeihakka-activity-7517831113751457792-3jLm",
    title: {
      et: "Termoprofiilid: loevad terviklahendused",
      en: "Thermal profiles: complete solutions matter",
      ru: "Термопрофили: важны комплексные решения",
    },
    excerpt: {
      et: "Aknatootja valikut ei kaaluta enam puit- või plastraami järgi — oluline on soojapidav ja õhutihe paigaldus.",
      en: "Window choice is no longer about timber vs. PVC — what counts is an airtight, warm installation.",
      ru: "Окна больше не выбирают по принципу «дерево или пластик» — важен тёплый и герметичный монтаж.",
    },
    body: {
      et: [
        "Termoprofiilide kasutamine on viimastel aastatel märkimisväärselt kasvanud, sest nii aknatootjad, projekteerijad kui ka lõppkasutajad soovivad energiatõhusat lahendust.",
        "Juba eeltöö käigus tuleb mõelda, kuidas avatäited paika saavad, kuidas tagada soojapidavus ja õhutihedus kogu perimeetri ulatuses ning kuidas fikseerida avatäide nii, et kinnitused ei lõtvuks.",
        "Aknad paigaldatakse aastateks ning koos soojusisolatsiooni ja fassaadikattega peavad need täitma oma ülesannet kogu selle aja vältel. Estplast on WARMOTECH termoprofiilide esindaja Eestis.",
      ],
      en: [
        "The use of thermal profiles has grown markedly, as window makers, designers and end users all want energy-efficient solutions.",
        "Planning must cover how openings are fitted, how to keep the whole perimeter warm and airtight, and how to fix the frame so the fixings do not loosen.",
        "Windows are installed for years and, together with insulation and cladding, must perform throughout. Estplast represents WARMOTECH thermal profiles in Estonia.",
      ],
      ru: [
        "Применение термопрофилей заметно выросло: производители окон, проектировщики и конечные пользователи хотят энергоэффективных решений.",
        "Уже на этапе подготовки нужно продумать монтаж проёмов, теплозащиту и герметичность по всему периметру и надёжную фиксацию без ослабления креплений.",
        "Окна ставятся на годы и вместе с утеплением и фасадом должны работать всё это время. Estplast — представитель термопрофилей WARMOTECH в Эстонии.",
      ],
    },
  },
  {
    slug: "eps-plaate-on-lihtne-kasitseda",
    date: "2026-10-12",
    tag: "artikkel",
    linkedin:
      "https://www.linkedin.com/posts/estplasttootmine_estplast-meiegak%C3%BClmeihakka-eps-activity-7515293105575796736-HKSx",
    title: {
      et: "EPS-plaate on lihtne käsitseda ja lõigata",
      en: "EPS boards are easy to handle and cut",
      ru: "Плиты EPS легко обрабатывать и резать",
    },
    excerpt: {
      et: "Tavalised tööriistad, ei tolmu ega nahaärritust — sama materjali kasutatakse ka toidupakendites.",
      en: "Ordinary tools, no dust or skin irritation — the same material is used in food packaging.",
      ru: "Обычные инструменты, без пыли и раздражения кожи — тот же материал используется в пищевой упаковке.",
    },
    body: {
      et: [
        "EPS-plaate on lihtne käsitseda tavaliste tööriistadega ning hõlpsalt soovitud mõõtu lõigata.",
        "Paigaldamisel pole vaja kasutada isikukaitsevahendeid, sest polümeersed soojustusmaterjalid ei eralda töötlemistolmu ega tekita nahaärritusi.",
        "EPS-i ohutusest annab kinnitust seegi, et sama materjali kasutatakse ka toiduainete pakkematerjalides ja mänguasjades.",
      ],
      en: [
        "EPS boards are easy to handle with ordinary tools and simple to cut to size.",
        "No personal protective equipment is needed for installation, as polymer insulation does not release dust or irritate the skin.",
        "The same material is used in food packaging and toys — further proof of its safety.",
      ],
      ru: [
        "Плиты EPS легко обрабатывать обычными инструментами и резать в нужный размер.",
        "При монтаже не нужны средства индивидуальной защиты: полимерные утеплители не пылят и не раздражают кожу.",
        "О безопасности EPS говорит и то, что тот же материал используется в пищевой упаковке и игрушках.",
      ],
    },
  },
  {
    slug: "warmotech-pro-kinnitusraam",
    date: "2026-10-05",
    tag: "uudis",
    image: "/images/uudised/li-warmotech-pro.jpg",
    linkedin:
      "https://www.linkedin.com/posts/estplasttootmine_estplast-meiegak%C3%BClmeihakka-aken-activity-7512753088517025792-EX8m",
    title: {
      et: "WARMOTECH termoprofiilid ja PRO kinnitusraam",
      en: "WARMOTECH thermal profiles and the PRO mounting frame",
      ru: "Термопрофили WARMOTECH и монтажная рама PRO",
    },
    excerpt: {
      et: "Aken soojustuskihti kuni 100 mm, koormus alates 200 kg kinnituspunkti kohta, pikkus kuni 2750 mm.",
      en: "Window into the insulation layer by up to 100 mm, from 200 kg per fixing point, lengths up to 2750 mm.",
      ru: "Окно в слой утепления до 100 мм, от 200 кг на точку крепления, длина до 2750 мм.",
    },
    body: {
      et: [
        "Estplasti müüdavad WARMOTECH termoprofiilid on mõeldud akende ja uste paigaldamiseks soojustuskihti. PRO süsteemi kinnitusraamiga saab akna tugevalt ja turvaliselt seinale fikseerida.",
        "Profiilid on valmistatud 40–80 mm paksusest Warmotech-plaadist, mis tagab vastupidavuse, mõõtmete stabiilsuse, suure survetugevuse, veekindluse ja hea heliisolatsiooni. Välisküljel olev XPS-i kiht annab lisasoojustuse ja hea nakkepinna tihendustoodetele.",
        "Mehaaniline tugevus koormuspunkti kohta alates 200 kg · pikkus kuni 2750 mm · laius 80 mm · akna nihutamine soojustuskihti 70, 80, 90 või 100 mm · U-arv alates 0,61 W/m²K.",
      ],
      en: [
        "WARMOTECH thermal profiles sold by Estplast are designed for installing windows and doors in the insulation layer. The PRO mounting frame fixes the window firmly and safely to the wall.",
        "Profiles are made of 40–80 mm Warmotech board for durability, dimensional stability, high compressive strength, water resistance and good sound insulation. An outer XPS layer adds insulation and a good bonding surface for sealing products.",
        "Mechanical strength from 200 kg per load point · length up to 2750 mm · width 80 mm · window offset into insulation 70, 80, 90 or 100 mm · U-value from 0.61 W/m²K.",
      ],
      ru: [
        "Термопрофили WARMOTECH от Estplast предназначены для монтажа окон и дверей в слой утепления. Монтажная рама PRO надёжно фиксирует окно на стене.",
        "Профили изготовлены из плиты Warmotech толщиной 40–80 мм: прочность, стабильность размеров, высокая прочность на сжатие, водостойкость и хорошая звукоизоляция. Внешний слой XPS даёт дополнительное утепление и хорошую основу для герметиков.",
        "Прочность от 200 кг на точку нагрузки · длина до 2750 мм · ширина 80 мм · вынос окна в утепление 70, 80, 90 или 100 мм · U от 0,61 Вт/м²К.",
      ],
    },
  },
];
