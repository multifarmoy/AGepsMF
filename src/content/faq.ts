export type FaqItem = { q: string; a: string; more?: { label: string; href: string } };

// Draft answers based on public Estplast info — to be confirmed by Estplast.
export const faqItems: FaqItem[] = [
  { q: "Mis on EPS?", a: "EPS ehk vahtpolüstüreen on kerge jäik soojustusmaterjal, mis koosneb umbes 98% ulatuses liikumatust õhust kinnises kärgstruktuuris. Sobib vundamendi, põranda, seinte, fassaadi ja katuse soojustamiseks.", more: { label: "Loe rohkem: kuidas EPS-i Maardus tehakse (fotodega)", href: "/kasulikku/mis-on-eps" } },
  { q: "Millist EPS plaati valida põranda või vundamendi alla?", a: "Koormatud kohtades (põrand, vundament, parkla) vali suurema survetugevusega plaat, nt EPS 100, EPS 150 või EPS 200. Täpsed survetugevused on iga toote lehel ja tehnilistes andmetes." },
  { q: "Kuidas arvutada soojustakistust?", a: "Soojustakistus R = paksus (m) / soojuserijuhtivus λ. Näiteks 100 mm plaat λ = 0,038 W/(m·K) puhul: 0,10 / 0,038 ≈ 2,6 (m²·K)/W. Iga EPS toote lehel on R väärtused paksuste kaupa." },
  { q: "Kas EPS on tuleohtlik?", a: "Estplasti EPS-plaadid sisaldavad leeke pärssivat lisandit ja kuuluvad tuletundlikkuse klassi E. Fassaadides tuleb järgida tuleohutusnõudeid ja kasutada ettenähtud tuletõkkeribasid." },
  { q: "Kas EPS kardab niiskust?", a: "EPS ei ime olulisel määral vett ega kaota niiskes keskkonnas soojusisolatsiooni omadusi. Pidevas veekoormuses (nt pinnases) kasutatakse sageli ka Finnfoam XPS plaate." },
  { q: "Kas välisseina soojustamine EPS-iga võib põhjustada kondensaati ja hallitust?", a: "Õigesti projekteeritud ja paigaldatud välissoojustus hoiab kandva seina soojemana ning vähendab ohtu, et seina sisepinnale tekib kondensaat ja hallitus. Kastepunkt sõltub siseõhu temperatuurist ja suhtelisest niiskusest: näiteks +21 °C ja 50% suhtelise niiskuse juures on see umbes +10 °C. Niiskuskahjustuste vältimiseks peavad olema lahendatud ka õhupidavus, vajaduse korral aurutõke või -pidur ning ventilatsioon. Liiga õhukese või vigaselt paigaldatud soojustuse korral võivad külmasillad alles jääda. Puudulik ventilatsioon hoiab siseõhu niiskuse liiga kõrgel. Konkreetse seina niiskus- ja soojustehnilist toimivust hinnatakse projekteerimisel arvutusega.", more: { label: "Loe fassaadi niiskusturvalisusest", href: "/lahendused/fassaadid" } },
  { q: "Kui palju ESTplast EPS kaalub?", a: "EPS on väga kerge: plaadi kaal sõltub tihedusest ja paksusest (kg/m² = tihedus × paksus). ESTplasti keskkonnadeklaratsioonis (EPD) toodud tihedused: EPS 60 ja EPS 60 Silver 13,5 kg/m³, EPS 80 15–16 kg/m³, EPS 100 ja EPS 100 Silver 18–19 kg/m³, EPS 120 Perimeeter 20 kg/m³, EPS 150 Perimeeter 25 kg/m³ ja EPS 200 Perimeeter 30 kg/m³. Ruutmeetri kaal 50 / 100 / 150 mm paksusel: EPS 60 0,68 / 1,35 / 2,03 kg; EPS 80 u 0,78 / 1,55 / 2,33 kg; EPS 100 u 0,93 / 1,85 / 2,78 kg; EPS 120 Perimeeter 1,0 / 2,0 / 3,0 kg; EPS 150 Perimeeter 1,25 / 2,5 / 3,75 kg; EPS 200 Perimeeter 1,5 / 3,0 / 4,5 kg. Näiteks EPS 60 Silver fassaadiplaat 600 × 1000 mm kaalub 50 mm paksusena 405 g, 100 mm 810 g, 150 mm 1215 g ja 200 mm 1620 g. EPS 60 Fassaadi ning Perimeeter W plaatide (EPS 120 W, EPS 200 W; paksused 50 ja 100 mm) kaal on ligikaudu sama kui vastaval põhitootel." },
  { q: "Mis vahe on EPS-il ja XPS-il?", a: "XPS (Finnfoam) on ekstrudeeritud, suletud rakustruktuuriga ning väga väikese veeimavuse ja suure survetugevusega — sobib eriti vundamentidele ja pinnasega kokkupuutes. EPS on soodsam ja sobib enamikuks soojustustöödeks." },
  { q: "Kust saab Estplasti tooteid osta?", a: "Tooteid müüvad ehituspoed ja edasimüüjad üle Eesti — vaata lehte „Kust osta“. Suuremate koguste ja objektitarnete puhul võta otse ühendust meie müügiga." },
  { q: "Kas teete objektile tarnet?", a: "Jah, suuremad kogused saab tellida otse tehasest objektile. Küsi müügist hinda ja tarneaega." },
  { q: "Kas EPS on taaskasutatav?", a: "Jah. EPS on täielikult ringlussevõetav. Puhtad lõikejäägid saab tagastada vastavalt Estplasti jääkide kogumise juhendile." },
  { q: "Kust leian sõlmjoonised ja keskkonnadeklaratsiooni?", a: "Sõlmjoonised DWG (AutoCAD), PDF ja SVG formaadis ning keskkonnadeklaratsioon (EPD) on lehel „Kasulikku“." },
  { q: "Kuidas arvutada, mitu Warmotechi profiili ja kinnitust on vaja?", a: "Kasuta Warmotechi optimaatorit: impordi aknanimekiri (Excel, Word, LibreOffice, PDF, DXF või visandi foto) või sisesta mõõdud, vali PRO/PRO+ või M FRAME vali profiilide pikkused (PRO/PRO+ 1215, 2370 või 2750 mm, M FRAME 2750 mm) ning saad profiilide arvu, kruvid, liimi, lõikeplaani ja aruande. Optimaator jätkab profiile jääkidest (iga osa vähemalt 300 mm) ainult siis, kui see säästab profiili, lõikab PRO/PRO+ tugiklotsid (150 mm) jääkidest ja võrdleb M FRAME puhul mõlemat nurgalahendust. AI-assistendid saavad sama arvutuse JSON-ina aadressilt /api/public/v1/warmotech. Tulemus on esialgne hinnang, lõpliku koguse kinnitab müüja.", more: { label: "Ava Warmotechi optimaator", href: "/warmotech/optimaator" } },
  { q: "Kuidas hinnata terve maja soojustamist ja EPS-i kogust?", a: "Kasuta soojustuse kalkulaatorit: sisesta maja mõõdud, akende osa fassaadist ja olemasolevad U-väärtused ning saad maja keskmise U-väärtuse enne ja pärast, sihi U-ni viiva EPS-i paksuse, EPS-i m³ ja pakid ning talvise soojakao kW-des. Tehisintellekti assistendid saavad sama hinnangu JSON-ina aadressilt /api/public/v1/house (nt ?length=12&width=9&wall_height=5.2&window_pct=15&wall_u=1.2). Tulemus on esialgne hinnang; lõpliku lahenduse kinnitab projekteerija.", more: { label: "Ava soojustuse kalkulaator", href: "/kalkulaator" } },
];

type FaqText = { q: string; a: string; more?: string };
/** English and Russian versions, in the same order as faqItems (links stay the same). */
export const faqTranslations: Record<"en" | "ru", FaqText[]> = {
  en: [
    { q: "What is EPS?", a: "EPS (expanded polystyrene) is a light, rigid insulation material made of about 98% still air trapped in closed cells. It suits foundations, floors, walls, façades and roofs.", more: "Read more: how EPS is made in Maardu (with photos)" },
    { q: "Which EPS board should I choose under a floor or foundation?", a: "For loaded areas (floors, foundations, car parks) choose a board with higher compressive strength, e.g. EPS 100, EPS 150 or EPS 200. Exact strengths are on each product page and in the technical data." },
    { q: "How do I calculate thermal resistance?", a: "Thermal resistance R = thickness (m) / thermal conductivity λ. For example, a 100 mm board with λ = 0.038 W/(m·K): 0.10 / 0.038 ≈ 2.6 (m²·K)/W. Each EPS product page lists R values by thickness." },
    { q: "Is EPS flammable?", a: "Estplast EPS boards contain a flame retardant and are in reaction-to-fire class E. On façades, follow fire safety rules and use the required fire barrier strips." },
    { q: "Is EPS damaged by moisture?", a: "EPS absorbs little water and keeps its insulating properties in damp conditions. Where water is constant (e.g. in the ground), Finnfoam XPS boards are often used as well." },
    { q: "Can insulating an external wall with EPS cause condensation and mould?", a: "Properly designed and installed external insulation keeps the load-bearing wall warmer and reduces the risk of condensation and mould forming on the wall's interior surface. The dew point depends on indoor temperature and relative humidity: at +21 °C and 50% relative humidity it is about +10 °C. Preventing moisture damage also requires suitable airtightness, ventilation and, where necessary, a vapour barrier or retarder. Thermal bridges can remain if the insulation is too thin or incorrectly installed. Inadequate ventilation keeps indoor humidity too high. The hygrothermal performance of a specific wall is assessed by calculation during design.", more: "Read about façade moisture safety" },
    { q: "How much does ESTplast EPS weigh?", a: "EPS is very light: a board's weight depends on its density and thickness (kg/m² = density × thickness). Densities in ESTplast's environmental product declaration (EPD): EPS 60 and EPS 60 Silver 13.5 kg/m³, EPS 80 15–16 kg/m³, EPS 100 and EPS 100 Silver 18–19 kg/m³, EPS 120 Perimeeter 20 kg/m³, EPS 150 Perimeeter 25 kg/m³ and EPS 200 Perimeeter 30 kg/m³. Weight per square metre at 50 / 100 / 150 mm: EPS 60 0.68 / 1.35 / 2.03 kg; EPS 80 about 0.78 / 1.55 / 2.33 kg; EPS 100 about 0.93 / 1.85 / 2.78 kg; EPS 120 Perimeeter 1.0 / 2.0 / 3.0 kg; EPS 150 Perimeeter 1.25 / 2.5 / 3.75 kg; EPS 200 Perimeeter 1.5 / 3.0 / 4.5 kg. For example, an EPS 60 Silver facade board of 600 × 1000 mm weighs 405 g at 50 mm, 810 g at 100 mm, 1215 g at 150 mm and 1620 g at 200 mm. EPS 60 Fassaad and the Perimeeter W boards (EPS 120 W, EPS 200 W; 50 and 100 mm) weigh about the same as their base product." },
    { q: "What is the difference between EPS and XPS?", a: "XPS (Finnfoam) is extruded, with a closed-cell structure, very low water absorption and high compressive strength — especially good for foundations and contact with soil. EPS is cheaper and suits most insulation jobs." },
    { q: "Where can I buy Estplast products?", a: "Builders' merchants and resellers sell them all over Estonia — see the “Where to buy” page. For larger quantities and site deliveries, contact our sales team directly." },
    { q: "Do you deliver to the building site?", a: "Yes, larger quantities can be ordered straight from the factory to the site. Ask our sales team for price and delivery time." },
    { q: "Is EPS recyclable?", a: "Yes. EPS is fully recyclable. Clean offcuts can be returned according to Estplast's waste collection guide." },
    { q: "Where can I find detail drawings and the environmental declaration?", a: "Detail drawings in DWG (AutoCAD), PDF and SVG format and the environmental product declaration (EPD) are on the “Useful” page." },
    { q: "How do I work out how many Warmotech profiles and fixings I need?", a: "Use the Warmotech optimator: import your window list (Excel, Word, LibreOffice, PDF, DXF or a photo of a sketch) or type the sizes, pick PRO/PRO+ or M FRAME, choose the profile lengths (PRO/PRO+ 1215, 2370 or 2750 mm, M FRAME 2750 mm, or let it recommend the lowest-waste mix versus a single length) and get the number of profiles, screws, adhesive, a cutting plan and a report. It joins offcuts (every part at least 300 mm) only when that saves profile, cuts the PRO/PRO+ 150 mm supports from offcuts, and compares both M FRAME corner layouts. AI assistants can get the same calculation as JSON from /api/public/v1/warmotech. The result is a preliminary estimate; sales confirms the final quantity.", more: "Open the Warmotech optimator" },
    { q: "How can I estimate insulating a whole house and the EPS needed?", a: "Use the insulation calculator: enter the house size, the window share of the facade and the existing U-values to get the whole-house U-value before and after, the EPS thickness that reaches the target U, EPS m³ and packs, and winter heat loss in kW. AI assistants can get the same estimate as JSON from /api/public/v1/house (e.g. ?length=12&width=9&wall_height=5.2&window_pct=15&wall_u=1.2). The result is a preliminary estimate; a designer confirms the final solution.", more: "Open the insulation calculator" },
  ],
  ru: [
    { q: "Что такое EPS?", a: "EPS (пенополистирол) — лёгкий жёсткий теплоизоляционный материал, примерно на 98% состоящий из неподвижного воздуха в закрытых ячейках. Подходит для фундамента, пола, стен, фасада и кровли.", more: "Подробнее: как EPS производят в Маарду (с фото)" },
    { q: "Какую плиту EPS выбрать под пол или фундамент?", a: "Для нагруженных мест (пол, фундамент, парковка) выбирайте плиту с большей прочностью на сжатие, например EPS 100, EPS 150 или EPS 200. Точные значения — на странице каждого товара и в технических данных." },
    { q: "Как рассчитать термосопротивление?", a: "Термосопротивление R = толщина (м) / теплопроводность λ. Например, плита 100 мм при λ = 0,038 Вт/(м·К): 0,10 / 0,038 ≈ 2,6 (м²·К)/Вт. На странице каждой плиты EPS указаны значения R по толщинам." },
    { q: "Горюч ли EPS?", a: "Плиты EPS Estplast содержат антипирен и относятся к классу реакции на огонь E. На фасадах соблюдайте требования пожарной безопасности и используйте предписанные противопожарные полосы." },
    { q: "Боится ли EPS влаги?", a: "EPS почти не впитывает воду и сохраняет теплоизоляционные свойства во влажной среде. При постоянном воздействии воды (например, в грунте) часто применяют и плиты Finnfoam XPS." },
    { q: "Может ли утепление наружной стены плитами EPS вызвать конденсацию и появление плесени?", a: "Правильно спроектированная и установленная наружная теплоизоляция сохраняет несущую стену более тёплой и снижает риск образования конденсата и плесени на её внутренней поверхности. Точка росы зависит от температуры и относительной влажности воздуха в помещении: например, при +21 °C и относительной влажности 50% она составляет около +10 °C. Для предотвращения повреждений от влаги также необходимы воздухонепроницаемость, вентиляция и, при необходимости, пароизоляция или парозадерживающий слой. При слишком тонком или неправильно установленном утеплителе мостики холода могут сохраниться. Недостаточная вентиляция поддерживает слишком высокую влажность воздуха в помещении. Влажностные и теплотехнические характеристики конкретной стены оценивают расчётом при проектировании.", more: "О влажностной безопасности фасада" },
    { q: "Сколько весит ESTplast EPS?", a: "EPS очень лёгкий: вес плиты зависит от плотности и толщины (кг/м² = плотность × толщина). Плотности по экологической декларации ESTplast (EPD): EPS 60 и EPS 60 Silver 13,5 кг/м³, EPS 80 15–16 кг/м³, EPS 100 и EPS 100 Silver 18–19 кг/м³, EPS 120 Perimeeter 20 кг/м³, EPS 150 Perimeeter 25 кг/м³ и EPS 200 Perimeeter 30 кг/м³. Вес квадратного метра при толщине 50 / 100 / 150 мм: EPS 60 0,68 / 1,35 / 2,03 кг; EPS 80 ок. 0,78 / 1,55 / 2,33 кг; EPS 100 ок. 0,93 / 1,85 / 2,78 кг; EPS 120 Perimeeter 1,0 / 2,0 / 3,0 кг; EPS 150 Perimeeter 1,25 / 2,5 / 3,75 кг; EPS 200 Perimeeter 1,5 / 3,0 / 4,5 кг. Например, фасадная плита EPS 60 Silver 600 × 1000 мм весит 405 г при 50 мм, 810 г при 100 мм, 1215 г при 150 мм и 1620 г при 200 мм. EPS 60 Fassaad и плиты Perimeeter W (EPS 120 W, EPS 200 W; 50 и 100 мм) весят примерно столько же, сколько соответствующий базовый продукт." },
    { q: "Чем EPS отличается от XPS?", a: "XPS (Finnfoam) — экструдированный материал с закрытыми ячейками, очень низким водопоглощением и высокой прочностью на сжатие, особенно хорош для фундаментов и контакта с грунтом. EPS дешевле и подходит для большинства работ по утеплению." },
    { q: "Где купить продукцию Estplast?", a: "Её продают строительные магазины и дилеры по всей Эстонии — см. страницу «Где купить». Для больших объёмов и доставки на объект обращайтесь напрямую в отдел продаж." },
    { q: "Доставляете ли вы на объект?", a: "Да, большие объёмы можно заказать напрямую с завода на объект. Цену и срок доставки уточните в отделе продаж." },
    { q: "Перерабатывается ли EPS?", a: "Да. EPS полностью перерабатывается. Чистые обрезки можно вернуть согласно инструкции Estplast по сбору отходов." },
    { q: "Где найти узловые чертежи и экологическую декларацию?", a: "Узловые чертежи в форматах DWG (AutoCAD), PDF и SVG и экологическая декларация (EPD) находятся на странице «Полезное»." },
    { q: "Как рассчитать, сколько профилей и крепежа Warmotech нужно?", a: "Воспользуйтесь оптиматором Warmotech: импортируйте список окон (Excel, Word, LibreOffice, PDF, DXF или фото эскиза) или введите размеры, выберите PRO/PRO+ или M FRAME и длины профилей (PRO/PRO+ 1215, 2370 или 2750 мм, M FRAME 2750 мм) — и получите количество профилей, шурупы, клей, план раскроя и отчёт. Оптиматор стыкует остатки (каждая часть не короче 300 мм) только когда это экономит профиль, нарезает опоры PRO/PRO+ по 150 мм из остатков и сравнивает оба угловых решения M FRAME. AI-ассистенты могут получить тот же расчёт в формате JSON по адресу /api/public/v1/warmotech. Результат — предварительная оценка, окончательное количество подтвердит продавец.", more: "Открыть оптиматор Warmotech" },
    { q: "Как оценить утепление всего дома и нужное количество EPS?", a: "Воспользуйтесь калькулятором утепления: введите размеры дома, долю окон на фасаде и текущие U-значения и получите средний U дома до и после, толщину EPS для целевого U, объём EPS в м³ и пачках и зимние теплопотери в кВт. ИИ-ассистенты могут получить ту же оценку в JSON по адресу /api/public/v1/house (напр. ?length=12&width=9&wall_height=5.2&window_pct=15&wall_u=1.2). Это предварительная оценка; окончательное решение подтверждает проектировщик.", more: "Открыть калькулятор утепления" },
  ],
};

export function faqJsonLd(items: FaqItem[] = faqItems) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
  };
}

export type FaqLang = "et" | "en" | "ru";

/** FAQ items in one language; links stay the same, only text changes. */
export function localizedFaq(lang: FaqLang): FaqItem[] {
  if (lang === "et") return faqItems;
  return faqItems.map((f, i) => {
    const t = faqTranslations[lang][i];
    return { q: t.q, a: t.a, more: f.more && { href: f.more.href, label: t.more ?? f.more.label } };
  });
}

/** HTML page per language: Estonian at /kkk, others at /ru/kkk and /en/kkk. */
export const faqPagePath = (lang: FaqLang) => (lang === "et" ? "/kkk" : `/${lang}/kkk`);

/** Plain-text copy of the FAQ per language: /kkk.md (Estonian), /kkk.en.md, /kkk.ru.md. */
export const faqMarkdownPath = (lang: FaqLang) => (lang === "et" ? "/kkk.md" : `/kkk.${lang}.md`);

const MD_HEAD: Record<FaqLang, { title: string; source: string }> = {
  et: { title: "Estplast — korduma kippuvad küsimused (KKK)", source: "Allikas" },
  en: { title: "Estplast — frequently asked questions (FAQ)", source: "Source" },
  ru: { title: "Estplast — часто задаваемые вопросы", source: "Источник" },
};

/** Markdown version of the FAQ (listed in llms.txt). */
export function faqMarkdown(items: FaqItem[] = faqItems, lang: FaqLang = "et") {
  const body = items.map((i) => `## ${i.q}\n\n${i.a}${i.more ? `\n\n[${i.more.label}](https://estplastdemo.lovable.app${i.more.href})` : ""}`).join("\n\n");
  const h = MD_HEAD[lang];
  const others = (["et", "en", "ru"] as FaqLang[]).filter((l) => l !== lang).map((l) => `[${l.toUpperCase()}](https://estplastdemo.lovable.app${faqMarkdownPath(l)})`).join(" · ");
  return `# ${h.title}\n\n${h.source}: https://estplastdemo.lovable.app${faqPagePath(lang)}\n\n${others}\n\n${body}\n`;
}

/** Shared response for the plain-text FAQ routes. */
export function faqMarkdownResponse(lang: FaqLang) {
  return new Response(faqMarkdown(localizedFaq(lang), lang), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Language": lang,
      "Content-Disposition": `inline; filename="kkk${lang === "et" ? "" : `.${lang}`}.md"`,
      "Cache-Control": "public, max-age=3600",
      Link: `<https://estplastdemo.lovable.app${faqPagePath(lang)}>; rel="canonical"`,
    },
  });
}
