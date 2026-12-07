import { useState } from "react";
import { langPath, seoMeta, type SiteLang } from "@/lib/lang-path";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BRAND_SHARE_META } from "@/lib/share-image";
import { SiteLayout } from "@/components/SiteLayout";
const boardsWide = { url: "/assets/eps-valge-hall-pir.jpg" } as const;
import productIntros from "@/content/product-intros.json";
import { PageHero } from "@/components/PageHero";
import { FaqList } from "@/components/FaqList";
import { faqJsonLd } from "@/content/faq";
import { GUIDES, guideMarkdownFile } from "@/lib/guides.functions";
import { useT, useTr } from "@/lib/i18n";
import { filterGuidesByGroup, GUIDE_GROUPS, usefulLinks, type GuideFilter } from "@/content/kasulikku-links";

const L = {
  et: { eyebrow: "Kasulikku", title: "Juhendid, uuringud ja kasulik info", lede: "Mis on EPS, projekteerimise sõlmjoonised, keskkonnadeklaratsioon ja kasulikud lingid ehitajatele, projekteerijatele ning korteriühistutele.", s1: "01 / Tutvustus", eps: "Mis on EPS?", epsBody: "Vahtpolüstüreen ehk EPS on kerge jäik soojustusmaterjal, mis koosneb 98% ulatuses liikumatust õhust. Sobib hoone soojustamiseks keldrist katuseni — nii uusehitistes kui ka renoveerimisel.", more: "Loe rohkem", faq: "Korduma kippuvad küsimused", allFaq: "Kõik küsimused eraldi lehel", s2: "02 / Joonised", guides: "Juhendmaterjalid", guidesBody: "Sõlmjoonised projekteerijatele ja ehitajatele — DWG (AutoCAD), PDF ja SVG formaadis.", name: "Joonise nimetus", s3: "03 / EPD", epd: "Keskkonna\u00ADdeklaratsioon", epdBody: "Estplasti EPS-toodete keskkonnadeklaratsioon (EPD) annab läbipaistva ülevaate toote keskkonnamõjust kogu elutsükli jooksul.", web: "Loe veebis", s4: "04 / Artiklid ja uuringud", links: "Kasulikud lingid", read: "Loe", open: "Ava", pages: "lk", note: "" },
  en: { eyebrow: "Useful", title: "Guides, studies and useful information", lede: "What EPS is, design detail drawings, the environmental declaration and useful links for builders, designers and apartment associations.", s1: "01 / Introduction", eps: "What is EPS?", epsBody: "Expanded polystyrene (EPS) is a light, rigid insulation material that is 98% still air. It insulates a building from basement to roof — in new builds and renovations alike.", more: "Read more", faq: "Frequently asked questions", allFaq: "All questions on one page", s2: "02 / Drawings", guides: "Design guides", guidesBody: "Detail drawings for designers and builders — in DWG (AutoCAD), PDF and SVG format.", name: "Drawing", s3: "03 / EPD", epd: "Environmental declaration", epdBody: "The environmental product declaration (EPD) for Estplast EPS gives a transparent view of the product's impact over its whole life cycle.", web: "Read online", s4: "04 / Articles and studies", links: "Useful links", read: "Read", open: "Open", pages: "p.", note: "Some long studies and regulations remain in Estonian; the EPD is in English." },
  ru: { eyebrow: "Полезное", title: "Руководства, исследования и полезная информация", lede: "Что такое EPS, узловые чертежи, экологическая декларация и полезные ссылки для строителей, проектировщиков и квартирных товариществ.", s1: "01 / Введение", eps: "Что такое EPS?", epsBody: "Пенополистирол (EPS) — лёгкий жёсткий утеплитель, на 98% состоящий из неподвижного воздуха. Подходит для утепления здания от подвала до крыши — в новостройках и при реновации.", more: "Подробнее", faq: "Часто задаваемые вопросы", allFaq: "Все вопросы на отдельной странице", s2: "02 / Чертежи", guides: "Узловые чертежи", guidesBody: "Чертежи для проектировщиков и строителей — в форматах DWG (AutoCAD), PDF и SVG.", name: "Название чертежа", s3: "03 / EPD", epd: "Экологическая декларация", epdBody: "Экологическая декларация (EPD) продукции Estplast EPS прозрачно показывает воздействие продукта на протяжении всего жизненного цикла.", web: "Читать онлайн", s4: "04 / Статьи и исследования", links: "Полезные ссылки", read: "Читать", open: "Открыть", pages: "стр.", note: "Некоторые длинные исследования и нормативные документы остаются на эстонском языке; EPD — на английском." },
} as const;

export const Route = createFileRoute("/kasulikku")({
  head: ({ match }) => ({
    meta: [
      ...seoMeta(match.context.lang, { et: ["Kasulikku — Estplast", "Mis on EPS, juhendmaterjalid, keskkonnadeklaratsioon ja kasulikud lingid."], en: ["Useful information — Estplast", "What EPS is, guides, the environmental product declaration and useful links."], ru: ["Полезная информация — Estplast", "Что такое EPS, руководства, экологическая декларация и полезные ссылки."] }),
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }, ...BRAND_SHARE_META,
    ],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(faqJsonLd()) }],
  }),
  component: KasulikkuPage,
});

type LocalTitle = Record<"et" | "en" | "ru", string>;

const epsProperties: { title: LocalTitle; body: LocalTitle }[] = [
  { title: { et: "Hea soojapidavus", en: "Excellent thermal insulation", ru: "Отличная теплоизоляция" }, body: { et: "EPS-materjal koosneb 98% ulatuses liikumatust õhust kinnises kärgstruktuuris — parim looduslik soojusisolaator. Omadused säilivad ka niiskuses ja külmas.", en: "EPS consists of 98% still air in a closed cellular structure — the best natural thermal insulator. Its properties endure moisture and cold.", ru: "EPS на 98% состоит из неподвижного воздуха в закрытой ячеистой структуре — лучшего природного теплоизолятора. Свойства сохраняются во влаге и на холоде." } },
  { title: { et: "Helikindlus ja tuuletõke", en: "Sound insulation and wind barrier", ru: "Звукоизоляция и ветрозащита" }, body: { et: "EPS-soojustus toimib ka tuuletõkkena ja parandab konstruktsiooni helikindlust — lisaplaati pole vaja.", en: "EPS insulation also acts as a wind barrier and improves the structure's sound insulation — no extra board is needed.", ru: "Утеплитель EPS также служит ветрозащитой и улучшает звукоизоляцию конструкции — дополнительная плита не нужна." } },
  { title: { et: "Vee- ja niiskuskindlus", en: "Water and moisture resistance", ru: "Водо- и влагостойкость" }, body: { et: "EPS ei ime endasse vett ega kaota niisketes tingimustes soojusisolatsiooni omadusi.", en: "EPS does not absorb water or lose its insulating properties in damp conditions.", ru: "EPS не впитывает воду и не теряет теплоизоляционных свойств во влажных условиях." } },
  { title: { et: "Tuleohutus", en: "Fire safety", ru: "Пожарная безопасность" }, body: { et: "EPS-plaadid sisaldavad leeke pärssivat lisandit ja kuuluvad tuletundlikkuse klassi E.", en: "EPS boards contain a flame-retardant additive and belong to reaction-to-fire class E.", ru: "Плиты EPS содержат антипирен и относятся к классу реакции на огонь E." } },
  { title: { et: "Keskkonnasõbralik", en: "Environmentally conscious", ru: "Экологичность" }, body: { et: "EPS koosneb 98% õhust ja 2% polüstüreenist. Materjal on täielikult ringlussevõetav.", en: "EPS consists of 98% air and 2% polystyrene. The material is fully recyclable.", ru: "EPS состоит на 98% из воздуха и на 2% из полистирола. Материал полностью пригоден для переработки." } },
  { title: { et: "Pikaealine ja vastupidav", en: "Durable and long-lasting", ru: "Долговечность и надёжность" }, body: { et: "Ei mädane, ei lagune ega kaota aja jooksul oma omadusi. Eluiga ületab hoone enda eluea.", en: "It does not rot, decompose or lose its properties over time. Its service life exceeds that of the building.", ru: "Не гниёт, не разлагается и не теряет свойств со временем. Срок службы превышает срок службы самого здания." } },
];

const drawings: { name: string; pdf: string; svg: string; dwg: string }[] = [
  { name: "Vundamendi perimeetri horisontaalne soojustus", pdf: "/kasulikku/joonised/01-vundamendi-perimeetri-horisontaalne-soojustus.pdf", svg: "/kasulikku/joonised/01-vundamendi-perimeetri-horisontaalne-soojustus.svg", dwg: "/kasulikku/joonised/01-vundamendi-perimeetri-horisontaalne-soojustus.dwg" },
  { name: "Välimise soojusisolatsiooniga seina ühendus lintvundamendi ja põrandaga", pdf: "/kasulikku/joonised/02-valimise-soojusisolatsiooniga-seina-uhendus-lintvundamendi-ja-porandaga.pdf", svg: "/kasulikku/joonised/02-valimise-soojusisolatsiooniga-seina-uhendus-lintvundamendi-ja-porandaga.svg", dwg: "/kasulikku/joonised/02-valimise-soojusisolatsiooniga-seina-uhendus-lintvundamendi-ja-porandaga.dwg" },
  { name: "Kihilise vundamendi ühendus seina soojustusega", pdf: "/kasulikku/joonised/03-kihilise-vundamendi-uhendus-seina-soojustusega.pdf", svg: "/kasulikku/joonised/03-kihilise-vundamendi-uhendus-seina-soojustusega.svg", dwg: "/kasulikku/joonised/03-kihilise-vundamendi-uhendus-seina-soojustusega.dwg" },
  { name: "Keldri seina (vundamendi) soojustus", pdf: "/kasulikku/joonised/04-keldri-seina-vundamendi-soojustus.pdf", svg: "/kasulikku/joonised/04-keldri-seina-vundamendi-soojustus.svg", dwg: "/kasulikku/joonised/04-keldri-seina-vundamendi-soojustus.dwg" },
  { name: "Renoveeritavate paneelmajade keldriga sokli soojusisolatsioon", pdf: "/kasulikku/joonised/05-renoveeritavate-paneelmajade-keldriga-sokli-soojusisolatsioon.pdf", svg: "/kasulikku/joonised/05-renoveeritavate-paneelmajade-keldriga-sokli-soojusisolatsioon.svg", dwg: "/kasulikku/joonised/05-renoveeritavate-paneelmajade-keldriga-sokli-soojusisolatsioon.dwg" },
  { name: "Pinnasel paikneva põranda, sokli ja välisseina soojustus", pdf: "/kasulikku/joonised/06-pinnasel-paikneva-poranda-sokli-ja-valisseina-soojustus.pdf", svg: "/kasulikku/joonised/06-pinnasel-paikneva-poranda-sokli-ja-valisseina-soojustus.svg", dwg: "/kasulikku/joonised/06-pinnasel-paikneva-poranda-sokli-ja-valisseina-soojustus.dwg" },
  { name: "Akna paiknemine soojustuse tasapinnas (tuulduv fassaad, horisontaallõige)", pdf: "/kasulikku/joonised/07-akna-paiknemine-soojustuse-tasapinnas-tuulduv-fassaad-horisontaalloige.pdf", svg: "/kasulikku/joonised/07-akna-paiknemine-soojustuse-tasapinnas-tuulduv-fassaad-horisontaalloige.svg", dwg: "/kasulikku/joonised/07-akna-paiknemine-soojustuse-tasapinnas-tuulduv-fassaad-horisontaalloige.dwg" },
  { name: "Akna paiknemine soojustuse tasapinnas (tuulduv fassaad, vertikaallõige)", pdf: "/kasulikku/joonised/08-akna-paiknemine-soojustuse-tasapinnas-tuulduv-fassaad-vertikaalloige.pdf", svg: "/kasulikku/joonised/08-akna-paiknemine-soojustuse-tasapinnas-tuulduv-fassaad-vertikaalloige.svg", dwg: "/kasulikku/joonised/08-akna-paiknemine-soojustuse-tasapinnas-tuulduv-fassaad-vertikaalloige.dwg" },
  { name: "Akna paiknemine soojustuse tasapinnas (mittetuulduv fassaad)", pdf: "/kasulikku/joonised/09-akna-paiknemine-soojustuse-tasapinnas-mittetuulduv-fassaad.pdf", svg: "/kasulikku/joonised/09-akna-paiknemine-soojustuse-tasapinnas-mittetuulduv-fassaad.svg", dwg: "/kasulikku/joonised/09-akna-paiknemine-soojustuse-tasapinnas-mittetuulduv-fassaad.dwg" },
  { name: "Vihmaveetoru kinnitus soojustatud seinale", pdf: "/kasulikku/joonised/10-vihmaveetoru-kinnitus-soojustatud-seinale.pdf", svg: "/kasulikku/joonised/10-vihmaveetoru-kinnitus-soojustatud-seinale.svg", dwg: "/kasulikku/joonised/10-vihmaveetoru-kinnitus-soojustatud-seinale.dwg" },
  { name: "Soojusisolatsioon teras­konstruktsioonist hoone seintes ja katusel (katuse ja seina lõige)", pdf: "/kasulikku/joonised/12-soojusisolatsioon-teraskonstruktsioonist-hoone-seintes-ja-katusel-katuse-ja-sein.pdf", svg: "/kasulikku/joonised/12-soojusisolatsioon-teraskonstruktsioonist-hoone-seintes-ja-katusel-katuse-ja-sein.svg", dwg: "/kasulikku/joonised/12-soojusisolatsioon-teraskonstruktsioonist-hoone-seintes-ja-katusel-katuse-ja-sein.dwg" },
  { name: "Soojusisolatsioon teras­konstruktsioonist hoone seintes ja katusel (karniisi sõlm)", pdf: "/kasulikku/joonised/13-soojusisolatsioon-teraskonstruktsioonist-hoone-seintes-ja-katusel-karniisi-solm.pdf", svg: "/kasulikku/joonised/13-soojusisolatsioon-teraskonstruktsioonist-hoone-seintes-ja-katusel-karniisi-solm.svg", dwg: "/kasulikku/joonised/13-soojusisolatsioon-teraskonstruktsioonist-hoone-seintes-ja-katusel-karniisi-solm.dwg" },
  { name: "Sarikatevahelise soojusisolatsiooniga viilkatuse ühendus seinaga (räästas)", pdf: "/kasulikku/joonised/14-sarikatevahelise-soojusisolatsiooniga-viilkatuse-uhendus-seinaga-raastas.pdf", svg: "/kasulikku/joonised/14-sarikatevahelise-soojusisolatsiooniga-viilkatuse-uhendus-seinaga-raastas.svg", dwg: "/kasulikku/joonised/14-sarikatevahelise-soojusisolatsiooniga-viilkatuse-uhendus-seinaga-raastas.dwg" },
  { name: "Sarikate kohal oleva soojusisolatsiooniga viilkatuse ühendus seinaga", pdf: "/kasulikku/joonised/15-sarikate-kohal-oleva-soojusisolatsiooniga-viilkatuse-uhendus-seinaga.pdf", svg: "/kasulikku/joonised/15-sarikate-kohal-oleva-soojusisolatsiooniga-viilkatuse-uhendus-seinaga.svg", dwg: "/kasulikku/joonised/15-sarikate-kohal-oleva-soojusisolatsiooniga-viilkatuse-uhendus-seinaga.dwg" },
  { name: "Lamekatusega hoone katuse, parapeti ja fassaadi soojustamine", pdf: "/kasulikku/joonised/16-lamekatusega-hoone-katuse-parapeti-ja-fassaadi-soojustamine.pdf", svg: "/kasulikku/joonised/16-lamekatusega-hoone-katuse-parapeti-ja-fassaadi-soojustamine.svg", dwg: "/kasulikku/joonised/16-lamekatusega-hoone-katuse-parapeti-ja-fassaadi-soojustamine.dwg" },
];

const drawingNames: Record<string, { en: string; ru: string }> = {
  "Vundamendi perimeetri horisontaalne soojustus": { en: "Horizontal insulation around the foundation perimeter", ru: "Горизонтальное утепление по периметру фундамента" },
  "Välimise soojusisolatsiooniga seina ühendus lintvundamendi ja põrandaga": { en: "Junction of an externally insulated wall with a strip foundation and floor", ru: "Узел примыкания стены с наружным утеплением к ленточному фундаменту и полу" },
  "Kihilise vundamendi ühendus seina soojustusega": { en: "Junction of a layered foundation with wall insulation", ru: "Узел примыкания слоистого фундамента к утеплению стены" },
  "Keldri seina (vundamendi) soojustus": { en: "Basement wall (foundation) insulation", ru: "Утепление стены подвала (фундамента)" },
  "Renoveeritavate paneelmajade keldriga sokli soojusisolatsioon": { en: "Plinth insulation with a basement in renovated panel buildings", ru: "Теплоизоляция цоколя с подвалом при реновации панельных домов" },
  "Pinnasel paikneva põranda, sokli ja välisseina soojustus": { en: "Insulation of a ground-bearing floor, plinth and external wall", ru: "Утепление пола по грунту, цоколя и наружной стены" },
  "Akna paiknemine soojustuse tasapinnas (tuulduv fassaad, horisontaallõige)": { en: "Window positioned in the insulation plane (ventilated facade, horizontal section)", ru: "Окно в плоскости утеплителя (вентилируемый фасад, горизонтальный разрез)" },
  "Akna paiknemine soojustuse tasapinnas (tuulduv fassaad, vertikaallõige)": { en: "Window positioned in the insulation plane (ventilated facade, vertical section)", ru: "Окно в плоскости утеплителя (вентилируемый фасад, вертикальный разрез)" },
  "Akna paiknemine soojustuse tasapinnas (mittetuulduv fassaad)": { en: "Window positioned in the insulation plane (non-ventilated facade)", ru: "Окно в плоскости утеплителя (невентилируемый фасад)" },
  "Vihmaveetoru kinnitus soojustatud seinale": { en: "Downpipe fixing to an insulated wall", ru: "Крепление водосточной трубы к утеплённой стене" },
  "Soojusisolatsioon teraskonstruktsioonist hoone seintes ja katusel (katuse ja seina lõige)": { en: "Thermal insulation in steel-framed walls and roof (roof and wall section)", ru: "Теплоизоляция стен и крыши здания со стальным каркасом (разрез крыши и стены)" },
  "Soojusisolatsioon teraskonstruktsioonist hoone seintes ja katusel (karniisi sõlm)": { en: "Thermal insulation in steel-framed walls and roof (cornice detail)", ru: "Теплоизоляция стен и крыши здания со стальным каркасом (узел карниза)" },
  "Sarikatevahelise soojusisolatsiooniga viilkatuse ühendus seinaga (räästas)": { en: "Junction of a pitched roof with insulation between rafters and a wall (eaves)", ru: "Примыкание скатной крыши с утеплением между стропилами к стене (карнизный свес)" },
  "Sarikate kohal oleva soojusisolatsiooniga viilkatuse ühendus seinaga": { en: "Junction of a pitched roof with insulation above the rafters and a wall", ru: "Примыкание скатной крыши с утеплением над стропилами к стене" },
  "Lamekatusega hoone katuse, parapeti ja fassaadi soojustamine": { en: "Insulating the roof, parapet and facade of a flat-roofed building", ru: "Утепление крыши, парапета и фасада здания с плоской кровлей" },
};

function drawingName(name: string, lang: SiteLang) {
  return lang === "et" || lang === "lv" ? name : drawingNames[name.replace(/\u00ad/g, "")]?.[lang] ?? name;
}

function KasulikkuPage() {
  const { dictLang, lang: visitorLang } = useT();
  const tr = useTr();
  const tx = L[dictLang] ?? L.et;
  const [group, setGroup] = useState<GuideFilter>("all");
  const visibleLinks = filterGuidesByGroup(group);
  const groupLabels: Record<GuideFilter, string> = {
    all: tr({ et: "Kõik", en: "All", ru: "Все", lv: "Visi" }),
    eps: "EPS",
    xps: "XPS",
    pir: "PIR",
    other: tr({ et: "Muu", en: "Other", ru: "Другое", lv: "Citi" }),
  };
  return (
    <SiteLayout>
      {/* HERO */}
      <PageHero
        variant="plain"
        eyebrow={tx.eyebrow}
        title={tx.title}
        lede={tx.note ? `${tx.lede} ${tx.note}` : tx.lede}
      />
      <div className="border-b border-border bg-white">
        <img src={boardsWide.url} alt={tr({ et: "Valge EPS, grafiidiga hall EPS ja PIR-plaat kõrvuti", en: "White EPS, graphite grey EPS and a PIR board side by side", ru: "Белый EPS, серый графитовый EPS и плита PIR рядом", lv: "Baltā EPS, pelēkā grafīta EPS un PIR plātne blakus" })} width={950} height={400} className="mx-auto block max-h-64 w-auto max-w-full object-contain" />
      </div>

      {/* MIS ON EPS */}
      <section id="mis-on-eps" className="border-b border-border">
        <div className="container-editorial py-20">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-12 md:grid-cols-12">
            <div className="min-w-0 md:col-span-4">
              <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{tx.s1}</div>
              <h2 className="mt-4 font-display text-3xl uppercase leading-[0.95] md:text-4xl">{tx.eps}</h2>
              <p className="mt-6 text-base text-muted-foreground">
                {tx.epsBody}
              </p>
              <a
                href={langPath(dictLang, "/kasulikku/mis-on-eps")}
                className="mt-6 inline-flex max-w-full items-center py-2 text-xl font-semibold uppercase tracking-normal text-accent hover:underline"
              >
                {tx.more} →
              </a>
            </div>
            <div className="min-w-0 md:col-span-8">
              <div className="grid gap-6 sm:grid-cols-2">
                {epsProperties.map((p) => (
                  <div key={p.title.et} className="border-t-2 border-border pt-4">
                    <div className="font-display text-lg uppercase">{p.title[dictLang]}</div>
                    <p className="mt-2 text-sm text-muted-foreground">{p.body[dictLang]}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* KKK */}
      <section id="kkk" className="border-b border-border">
        <div className="container-editorial py-20">
          <div className="mb-10">
            <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">KKK</div>
            <h2 className="mt-4 font-display text-3xl uppercase leading-[0.95] md:text-4xl">{tx.faq}</h2>
          </div>
          <div className="max-w-4xl"><FaqList /></div>
          <Link to="/kkk" className="mt-6 inline-flex text-sm font-semibold uppercase tracking-widest text-accent hover:underline">{tx.allFaq} →</Link>
        </div>
      </section>

      {/* KESKKONNADEKLARATSIOON */}
      <section id="keskkonnadeklaratsioon" className="border-b border-border bg-accent/5">
        <div className="container-editorial py-20">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-12 md:grid-cols-12">
            <div className="min-w-0 md:col-span-4">
              <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{tx.s3}</div>
              <h2 className="mt-4 font-display text-[clamp(1.5rem,7.5vw,1.875rem)] uppercase leading-[0.95] break-words md:text-4xl">{tx.epd}</h2>
            </div>
            <div className="min-w-0 md:col-span-8">
              <p className="text-base text-muted-foreground">
                {tx.epdBody}
              </p>
              <a
                href="/kasulikku/keskkonnadeklaratsioon"
                className="mt-6 inline-flex rounded-sm bg-accent px-6 py-3 text-sm font-semibold uppercase tracking-widest text-accent-foreground hover:opacity-90"
              >
                {tx.web} →
              </a>
              <a
                href="/kasulikku/keskkonnadeklaratsioon.pdf"
                download
                className="ml-3 mt-6 inline-flex rounded-sm border-2 border-border px-6 py-3 text-sm font-semibold uppercase tracking-widest hover:border-accent hover:text-accent"
              >
                PDF ↓
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* USEFUL LINKS */}
      <section id="silver" className="border-b border-border">
        <div className="container-editorial py-12">
          <h2 className="font-display text-2xl uppercase md:text-3xl">
            {tr({ et: "ESTplast Silver — soojapidavus ja sisekliima", en: "ESTplast Silver — insulation and indoor climate", ru: "ESTplast Silver — теплоизоляция и микроклимат", lv: "ESTplast Silver — siltumizolācija un iekštelpu klimats" })}
          </h2>
          <div className="mt-6 max-w-4xl space-y-4 text-base leading-relaxed text-body-soft">
            {tr(productIntros["eps-60-silver"]).split("\n\n").slice(2).map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>
      <section id="lingid">
        <div className="container-editorial py-20">
          <div className="mb-6">
            <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{tx.s4}</div>
            <h2 className="mt-4 font-display text-3xl uppercase leading-[0.95] md:text-4xl">{tx.links}</h2>
          </div>
          <div className="mb-6 rounded-sm border-2 border-border bg-card p-4">
            <p id="guide-filter-label" className="text-xs font-bold uppercase tracking-[0.16em] text-body-soft">
              {tr({ et: "Filtreeri materjali või teema järgi", en: "Filter by material or topic", ru: "Фильтр по материалу или теме", lv: "Filtrēt pēc materiāla vai tēmas" })}
            </p>
            <div role="group" aria-labelledby="guide-filter-label" className="mt-3 flex flex-wrap gap-2">
              {(["all", ...GUIDE_GROUPS] as GuideFilter[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={group === key}
                  aria-controls="guide-list"
                  onClick={() => setGroup(key)}
                  className={`inline-flex min-h-10 items-center gap-2 rounded-sm border-2 px-4 py-2 text-sm font-bold uppercase tracking-wide transition-colors ${group === key ? "border-accent bg-accent text-accent-foreground" : "border-border bg-background hover:border-accent hover:text-accent"}`}
                >
                  {groupLabels[key]}
                  <span className="text-xs font-semibold opacity-75">{filterGuidesByGroup(key).length}</span>
                </button>
              ))}
            </div>
            <p className="mt-3 text-sm text-muted-foreground" aria-live="polite">
              {tr({ et: "Näitan", en: "Showing", ru: "Показано", lv: "Rādīts" })} {visibleLinks.length} / {usefulLinks.length}
            </p>
          </div>
          <ul id="guide-list" className="divide-y-2 divide-border border-y-2 border-border">
            {visibleLinks.map((l) => {
              const slug = l.href.startsWith("/kasulikku/") ? l.href.slice("/kasulikku/".length) : null;
              const g = slug && Object.hasOwn(GUIDES, slug) ? GUIDES[slug] : null;
              const external = l.href.startsWith("http");
              const listLang = visitorLang === "lv" && g?.translations?.lv ? "lv" : dictLang;
              const articleHref = external ? l.href : langPath(listLang, l.href);
              const mdLang = listLang !== "et" && g?.translations?.[listLang] ? listLang : undefined;
              return (
                <li key={l.href} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-5">
                  <a
                    href={articleHref}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noreferrer" : undefined}
                    className="min-w-0 flex-1 basis-full text-base transition-colors break-words hover:text-accent sm:basis-auto md:text-lg"
                  >
                    {listLang !== "et" ? g?.translations?.[listLang]?.title ?? l.title[dictLang] : l.title[dictLang]}
                    {g?.pages ? <span className="ml-2 text-sm text-muted-foreground">· PDF {g.pages} {tx.pages}</span> : null}
                  </a>
                  <span className="flex shrink-0 items-center gap-4 text-xs font-bold uppercase tracking-widest">
                    <a href={articleHref} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined} className="text-muted-foreground hover:text-accent">{external ? `${tx.open} ↗` : `${tx.read} →`}</a>
                    {g?.pdf && <a href={g.pdf} download className="text-accent hover:underline">PDF ↓</a>}
                    {g && slug && <a href={guideMarkdownFile(slug, mdLang)} download={`${slug}${mdLang ? `.${mdLang}` : ""}.md`} className="text-accent hover:underline">MD ↓</a>}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
      {/* JUHENDMATERJALID */}
      <section id="juhendmaterjalid" className="border-b border-border">
        <div className="container-editorial py-20">
          <div className="mb-10 flex items-end justify-between gap-6">
            <div className="min-w-0">
              <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{tx.s2}</div>
              <h2 className="mt-4 font-display text-[clamp(1.35rem,7vw,1.875rem)] uppercase leading-[0.95] break-words md:text-4xl">{tx.guides}</h2>
              <p className="mt-4 max-w-2xl text-base text-muted-foreground">
                {tx.guidesBody}
              </p>
            </div>
          </div>
          <div className="overflow-hidden border-2 border-border">
            <div className="grid grid-cols-[minmax(0,1fr)_repeat(3,2.75rem)] gap-2 border-b-2 border-border bg-muted/40 px-2 py-3 text-[clamp(0.625rem,3.5vw,0.75rem)] font-bold uppercase tracking-widest sm:text-xs md:grid-cols-12 md:gap-4 md:px-4">
              <div className="min-w-0 md:col-span-8">{tx.name}</div>
              <div className="text-center md:col-span-2">DWG</div>
              <div className="text-center md:col-span-1">PDF</div>
              <div className="text-center md:col-span-1">SVG</div>
            </div>
            {drawings.map((d, i) => (
              <div
                key={d.name}
                className={`grid grid-cols-[minmax(0,1fr)_repeat(3,2.75rem)] items-center gap-2 px-2 py-4 text-sm md:grid-cols-12 md:gap-4 md:px-4 ${i % 2 ? "bg-muted/20" : ""}`}
              >
                <div className="min-w-0 break-words md:col-span-8">{drawingName(d.name, dictLang)}</div>
                <a
                  href={d.dwg}
                  download
                  aria-label={`DWG: ${drawingName(d.name, dictLang)}`}
                  className="text-center font-bold uppercase tracking-widest text-accent hover:underline md:col-span-2"
                >
                  DWG ↓
                </a>
                <a
                  href={d.pdf}
                  target="_blank"
                  rel="noreferrer"
                  className="text-center font-bold uppercase tracking-widest text-accent hover:underline md:col-span-1"
                >
                  PDF
                </a>
                <a
                  href={d.svg}
                  target="_blank"
                  rel="noreferrer"
                  className="text-center font-bold uppercase tracking-widest text-accent hover:underline md:col-span-1"
                >
                  SVG
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

    </SiteLayout>
  );
}
