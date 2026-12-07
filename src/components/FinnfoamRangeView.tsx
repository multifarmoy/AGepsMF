import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { PageHero, heroButton } from "@/components/PageHero";
import { finnfoamXps as staticFinnfoamXps, finnfoamXpsI18n } from "@/content/finnfoam-xps";
import { productIntro } from "@/content/product-extra";
import { useT, useTr } from "@/lib/i18n";
import { FinnfoamSubnav, XpsGuidesAndDocs } from "@/components/FinnfoamSections";
import { FinnfoamCardActions, FinnfoamProductImage } from "@/components/FinnfoamProductCard";
import { FINNFOAM_XPS_IMAGES } from "@/content/finnfoam-product-images";
import { finnfoamXpsSpecs } from "@/content/finnfoam-xps-specs";
import { productsQueryOptions, toXpsView } from "@/lib/products.pb";

/** The Finnfoam XPS range; the language comes from the address (/tooted/finnfoam, /ru/tooted/finnfoam, …). */
export function FinnfoamRangeView() {
  const tr = useTr();
  const { lang } = useT();
  const { data: managed } = useQuery(productsQueryOptions);
  const finnfoamXps = managed
    ? managed.filter((p) => p.brand === "finnfoam_xps").map(toXpsView)
    : staticFinnfoamXps.map((p) => ({ ...p, imageUrl: FINNFOAM_XPS_IMAGES[p.slug] ?? "" }));
  const loc = (slug: string, et: { edge: string; use: string }) => (lang === "et" ? et : finnfoamXpsI18n[slug]?.[lang === "fi" ? "en" : lang] ?? et);
  return <SiteLayout>
    <div className="[&_[data-hero]>.container-editorial]:py-8 desktop:[&_[data-hero]>.container-editorial]:py-5 [&_h1]:mt-3 [&_h1]:!text-3xl desktop:[&_h1]:!text-xl [&_[data-hero]_p]:mt-4 [&_[data-hero]_p]:text-sm [&_[data-hero]_.fade-up-delay-2.flex]:mt-5">
    <PageHero
      size="compact"
      variant="photo"
      wordmark={false}
      eyebrow="Finnfoam · XPS"
      title={tr({ et: "Pressitud polüstüreen", en: "Extruded polystyrene", ru: "Экструдированный пенополистирол" , lv: "Ekstrudētais putupolistirols" })}
      lede={tr({ et: "Suletud pooridega, veekindel ja tugev plaat külmatõkkeks, aluspõrandale, keldriseinale ja pööratud katusele.", en: "A closed-cell, water-resistant and strong board for frost barriers, sub-floors, basement walls and inverted roofs.", ru: "Закрытоячеистая, влагостойкая и прочная плита для защиты от промерзания, основания пола, стен подвала и инверсионной кровли." , lv: "Izturīga, ūdensizturīga plāksne ar slēgtu šūnu struktūru aizsardzībai pret salu, grīdu pamatnēm, pagrabu sienām un inversajiem jumtiem." })}
      image={{ src: "/images/hero/finnfoam-vundament.jpg", alt: tr({ et: "Rohekad XPS-plaadid maja vundamendil", en: "Green XPS boards on a house foundation", ru: "Зелёные плиты XPS на фундаменте дома" , lv: "Zaļas XPS plāksnes uz mājas pamatiem" }), position: "70% center" }}
      actions={<>
        <Button asChild className="h-auto min-h-10 whitespace-normal bg-band-foreground px-4 py-2 text-sm font-bold text-band hover:bg-band-foreground/90"><Link to="/kontakt">{tr({ et: "Küsi pakkumist", en: "Request a quote", ru: "Запросить цену", lv: "Pieprasīt cenu" })}</Link></Button>
        <Link to="/andmed/$brand" params={{ brand: "finnfoam" }} className={`${heroButton("photo", "secondary")} !min-h-10 !px-4 !py-2 !text-sm`}>{tr({ et: "Kõik 37 toodet · andmed", en: "All 37 products · data", ru: "Все 37 товаров · данные" , lv: "Visi 37 produkti · dati" })}</Link>
        <a href="https://finnfoam.ee" target="_blank" rel="noopener noreferrer" className={`${heroButton("photo", "secondary")} !min-h-10 !px-4 !py-2 !text-sm`}>finnfoam.ee ↗</a>
      </>}
    />
    </div>
    <FinnfoamSubnav current="xps" />
    <section className="border-b-2 border-border"><div className="container-editorial grid gap-4 py-8 md:grid-cols-3 md:py-10">
      <h2 className="font-display text-2xl uppercase md:col-span-3">{tr({ et: "Mis on XPS?", en: "What is XPS?", ru: "Что такое XPS?", lv: "Kas ir XPS?" })}</h2>
      <p className="text-sm leading-relaxed md:col-span-3 max-w-3xl">{tr({ et: "Finnfoami plaadid valmistatakse polüstüreenist ekstrudeerimise teel, mistõttu on nende struktuur täiesti ühtne ja suletud. Sellist materjali nimetatakse üldiselt XPS-iks. Suletud poorid hoiavad vee eemal ja jäik plaat kannab koormust – seepärast kasutatakse XPS-i seal, kus on märg ja raske: vundamendis, pinnasel põrandas, keldriseinas ja pööratud katusel.", en: "Finnfoam boards are made from polystyrene by extrusion, which gives them a completely uniform, closed structure. This type of material is generally called XPS. The closed cells keep water out and the rigid board carries load, so XPS is used where it is wet and heavy: in foundations, floors on soil, basement walls and inverted roofs.", ru: "Плиты Finnfoam изготавливают из полистирола методом экструзии, поэтому их структура полностью однородная и закрытая. Такой материал называют XPS. Закрытые ячейки не пропускают воду, а жёсткая плита держит нагрузку — поэтому XPS применяют там, где влажно и тяжело: в фундаменте, полу по грунту, стене подвала и инверсионной кровле.", lv: "Finnfoam plātnes ražo no polistirola ekstrūzijas ceļā, tāpēc to struktūra ir pilnīgi vienmērīga un slēgta. Šādu materiālu sauc par XPS. Slēgtās šūnas neielaiž ūdeni, bet stingrā plātne iztur slodzi, tāpēc XPS izmanto tur, kur ir mitrs un smagi: pamatos, grīdās uz grunts, pagraba sienās un inversajos jumtos." })}</p>
      {[[tr({ et: "Veekindel", en: "Water-resistant", ru: "Влагостойкий", lv: "Ūdensizturīgs" }), tr({ et: "Suletud rakustruktuur ei ime vett ka pinnases.", en: "The closed-cell structure does not soak up water, even in soil.", ru: "Закрытая структура не впитывает воду даже в грунте.", lv: "Slēgtā šūnu struktūra neuzsūc ūdeni arī gruntī." })], [tr({ et: "Tugev", en: "Strong", ru: "Прочный", lv: "Izturīgs" }), tr({ et: "Klassid FI/FL-300 kuni 700 – vali survetugevus koormuse järgi.", en: "Classes FI/FL-300 to 700 – choose compressive strength by load.", ru: "Классы FI/FL-300 до 700 — прочность выбирают по нагрузке.", lv: "Klases FI/FL-300 līdz 700 – spiedes izturību izvēlas pēc slodzes." })], [tr({ et: "Mitu servatüüpi", en: "Several edge types", ru: "Разные кромки", lv: "Vairāki malu veidi" }), tr({ et: "Sirge serv, poolsulund, sulund, sooned ja valmis vundamendivormid.", en: "Straight, half-lap, tongue-and-groove, grooved and ready foundation forms.", ru: "Прямая кромка, четверть, шпунт, канавки и готовые формы фундамента.", lv: "Taisna mala, pusspunde, spunde, rievas un gatavas pamatu veidnes." })]].map(([h, t]) => <div key={h} className="rounded-sm border-2 border-border bg-card p-3"><h3 className="font-display text-lg uppercase">{h}</h3><p className="mt-2 text-sm">{t}</p></div>)}
    </div></section>
    <section className="border-b-2 border-border bg-muted/40 dashed-bg">
    <div className="container-editorial py-8 md:py-10">
      <div className="grid items-stretch gap-4 md:grid-cols-2 xl:grid-cols-3">
        {finnfoamXps.map((p) => <article key={p.slug} className="flex h-full min-w-0 flex-col rounded-sm border-2 border-border bg-card p-3 transition-colors hover:border-accent">
          <FinnfoamProductImage src={p.imageUrl || FINNFOAM_XPS_IMAGES[p.slug] || "/images/kasulikku/finnfoam-xps-plaadid.jpg"} name={p.name} />
          <p className="text-sm font-bold uppercase text-accent">{loc(p.slug, p).edge}</p>
          <h2 className="mt-1 font-display text-lg uppercase leading-tight sm:text-xl"><Link to="/tooted/finnfoam/$slug" params={{ slug: p.slug }} className="hover:underline">{p.name}</Link></h2>
          <p className="mt-2 text-sm">{loc(p.slug, p).use}</p>
          {p.slug === "l-plokk-lbs-plaatvundamendile" && <p className="mt-3 text-sm leading-relaxed">{productIntro("l-plokk-lbs", lang)}</p>}
          <dl className="mt-3 grid flex-1 grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-x-3 gap-y-1.5 text-xs leading-relaxed [&_dd]:break-words">
            <dt className="font-semibold">{tr({ et: "λ deklareeritud", en: "Declared λ", ru: "Заявленная λ" , lv: "Deklarētā λ" })}</dt><dd>{p.lambdaDeclared ? `${p.lambdaDeclared} W/(m·K)` : tr({ et: "Vt tootelehte", en: "See data sheet", ru: "См. технический лист" , lv: "Skatīt tehnisko datu lapu" })}</dd>
            <dt className="font-semibold">{tr({ et: "Survetugevus", en: "Compressive strength", ru: "Прочность на сжатие" , lv: "Spiedes stiprība" })}</dt><dd>{p.compressionKPa ? `${p.compressionKPa} kPa` : tr({ et: "Vastavalt klassile", en: "Depends on class", ru: "Зависит от класса" , lv: "Atkarīgs no klases" })}</dd>
            <dt className="font-semibold">{tr({ et: "Mõõdud", en: "Size", ru: "Размеры" , lv: "Izmēri" })}</dt><dd>{p.dimensions.replace("kasulik", tr({ et: "kasulik", en: "effective", ru: "полезный" , lv: "lietderīgais" })).replace("Vt tootelehte", tr({ et: "Vt tootelehte", en: "See data sheet", ru: "См. технический лист" , lv: "Skatīt tehnisko datu lapu" }))}{p.dimensions.startsWith("Vt") ? "" : " mm"}</dd>
            <dt className="font-semibold">{tr({ et: "Paksused", en: "Thicknesses", ru: "Толщины" , lv: "Biezumi" })}</dt><dd>{p.thicknesses.replace("sõltub klassist", tr({ et: "sõltub klassist", en: "depends on class", ru: "зависит от класса" , lv: "atkarīgs no klases" })).replace("Vt tootelehte", tr({ et: "Vt tootelehte", en: "See data sheet", ru: "См. технический лист" , lv: "Skatīt tehnisko datu lapu" }))}</dd>
            <dt className="font-semibold">{tr({ et: "Variandid", en: "Variants", ru: "Варианты" , lv: "Varianti" })}</dt><dd>{p.variants.join(", ")}</dd>
            <dt className="font-semibold">{tr({ et: "Pakendi kogus / mõõdud", en: "Pack quantity / size", ru: "Кол-во / размер пачки" , lv: "Daudzums iepakojumā / izmēri" })}</dt><dd>{"–"}</dd>
            <dt className="font-semibold">{tr({ et: "Pakendi kaal", en: "Pack weight", ru: "Вес пачки" , lv: "Iepakojuma svars" })}</dt><dd>{"–"}</dd>
          </dl>
          <FinnfoamCardActions
            detailLink={<Link to="/tooted/finnfoam/$slug" params={{ slug: p.slug }}>{tr({ et: "Loe lähemalt →", en: "Read more →", ru: "Подробнее →" , lv: "Lasīt vairāk →" })}</Link>}
            priceLink={<Link to="/sellers">{tr({ et: "Küsi hinda", en: "Ask for price", ru: "Узнать цену" , lv: "Jautāt cenu" })}</Link>}
            dopUrl={finnfoamXpsSpecs[p.slug]?.find((c) => c.dopUrl)?.dopUrl}
            sourceUrl={p.sourceUrl}
          />
        </article>)}
      </div>
    </div>
    </section>
    <section className="border-b-2 border-border">
    <div className="container-editorial py-8 md:py-10">
      <h2 className="font-display text-2xl uppercase">{tr({ et: "Jäävraketis: soojustus ja raketis korraga", en: "Stay-in-place formwork: insulation and form in one", ru: "Несъёмная опалубка: утепление и опалубка сразу" , lv: "Paliekošie veidņi: siltumizolācija un veidņi vienā" })}</h2>
      <p className="mt-3 max-w-3xl text-sm">{tr({ et: "Finnfoami vundamendielemente ja soonitud plaate saab kasutada raketisena, millesse betoon valatakse otse. Võit ei ole ainult tugevus ja U-arv, vaid ehituse kiirus, täpsus ja mugavus.", en: "Finnfoam foundation elements and grooved boards can serve as the form that concrete is poured straight into. The gain is not only strength and U-value but speed, accuracy and convenience on site.", ru: "Фундаментные элементы и рифлёные плиты Finnfoam служат опалубкой, в которую бетон заливают напрямую. Выигрыш — не только прочность и U, но и скорость, точность и удобство." , lv: "Finnfoam pamatu elementus un rievotās plāksnes var izmantot kā veidņus, kuros betonu ielej tieši. Ieguvums ir ne tikai stiprība un U vērtība, bet arī darbu ātrums, precizitāte un ērtums būvlaukumā." })}</p>
      <Link to="/tooted/finnfoam/vundamendivormid" className="mt-3 inline-block text-sm font-bold uppercase underline-offset-2 hover:underline">{tr({ et: "Vundamendi- ja postivormid →", en: "Foundation and pillar forms →", ru: "Фундаментные и столбчатые формы →", lv: "Pamatu un stabu veidnes →" })}</Link>
      <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-sm border-2 border-border bg-card p-3"><h3 className="font-display text-lg uppercase">{tr({ et: "Üks töökäik", en: "One pass", ru: "Один проход" , lv: "Viens darba posms" })}</h3><p className="mt-2 text-sm">{tr({ et: "Plaat on ühtlasi raketis: pole vaja ehitada, lahti võtta ega hiljem soojustust eraldi liimida.", en: "The board is the formwork: nothing to build, strip or insulate separately afterwards.", ru: "Плита сама служит опалубкой: не нужно собирать, разбирать и отдельно утеплять потом." , lv: "Plāksne vienlaikus kalpo kā veidnis: nav atsevišķi jāizgatavo un jādemontē veidņi vai vēlāk jāierīko siltumizolācija." })}</p></div>
        <div className="rounded-sm border-2 border-border bg-card p-3"><h3 className="font-display text-lg uppercase">{tr({ et: "Sirge ja täpne", en: "Straight and accurate", ru: "Ровно и точно" , lv: "Taisni un precīzi" })}</h3><p className="mt-2 text-sm">{tr({ et: "Jäik XPS peab valu survele vastu vähese toestusega, sokkel jääb sirge ja tasandusvuuk õhuke.", en: "Rigid XPS resists the pour pressure with little bracing, so the plinth stays straight and needs thin levelling.", ru: "Жёсткий XPS выдерживает давление бетона при минимальных подпорках — цоколь ровный, выравнивание тонкое." , lv: "Stingrais XPS iztur betonēšanas spiedienu ar nelielu atbalstu skaitu, tāpēc cokols paliek taisns un nepieciešama tikai plāna izlīdzinošā kārta." })}</p></div>
        <div className="rounded-sm border-2 border-border bg-card p-3"><h3 className="font-display text-lg uppercase">{tr({ et: "Tihe nake", en: "Tight bond", ru: "Плотное сцепление" , lv: "Cieša saķere" })}</h3><p className="mt-2 text-sm">{tr({ et: "Soonitud pinnaga plaat kinnitub betooni külge, õhuvahet ega läbivaid ankruid ei jää.", en: "Grooved boards key into the concrete: no air gap and no anchors through the waterproofing.", ru: "Рифлёная плита сцепляется с бетоном: без воздушного зазора и анкеров через гидроизоляцию." , lv: "Rievotās plāksnes saķeras ar betonu: neveidojas gaisa sprauga un nav nepieciešami enkuri cauri hidroizolācijai." })}</p></div>
        <div className="rounded-sm border-2 border-border bg-card p-3"><h3 className="font-display text-lg uppercase">{tr({ et: "Odavam paigaldatuna", en: "Cheaper installed", ru: "Дешевле в монтаже" , lv: "Zemākas kopējās ierīkošanas izmaksas" })}</h3><p className="mt-2 text-sm">{tr({ et: "Materjal on kallim, kuid tööaja ja raketise kokkuhoid teeb jooksva meetri kogukulu sageli väiksemaks.", en: "Material costs more, but saved labour and formwork often lower the installed cost per metre.", ru: "Материал дороже, но экономия труда и опалубки часто снижает итоговую цену погонного метра." , lv: "Materiāls maksā vairāk, taču darbaspēka un veidņu ietaupījums bieži samazina kopējās ierīkošanas izmaksas uz tekošo metru." })}</p></div>
      </div>
      <p className="mt-4 text-sm text-muted-foreground">{tr({ et: "Konkreetsed elemendid ja paigaldusjuhised: finnfoam.ee.", en: "Specific elements and installation guides: finnfoam.ee.", ru: "Конкретные элементы и инструкции: finnfoam.ee." , lv: "Konkrēti elementi un montāžas instrukcijas: finnfoam.ee." })}</p>
    </div>
    </section>
    <section className="border-b-2 border-border"><div className="container-editorial grid max-w-4xl gap-4 py-8 md:grid-cols-2 md:py-10">
      <figure className="min-w-0"><img src="/images/kasulikku/finnfoam-xps-plaadid.jpg" alt={tr({ et: "Finnfoam XPS-plaadid", en: "Finnfoam XPS boards", ru: "Плиты Finnfoam XPS", lv: "Finnfoam XPS plātnes" })} loading="lazy" className="aspect-[16/9] w-full rounded-sm border-2 border-border object-cover" /></figure>
      <figure className="min-w-0"><img src="/images/kasulikku/finnfoam-tooteperekond.jpg" alt={tr({ et: "Finnfoami tooteperekond", en: "The Finnfoam product family", ru: "Семейство продуктов Finnfoam", lv: "Finnfoam produktu saime" })} loading="lazy" className="aspect-[16/9] w-full rounded-sm border-2 border-border object-cover" /></figure>
    </div></section>
    <XpsGuidesAndDocs />
    <p className="container-editorial py-8 text-sm text-muted-foreground">{tr({ et: "\u00a0finnfoam.ee\u00a0\nProjekteerimisel kasuta tootja kehtivat toimivusdeklaratsiooni.", en: "Data: finnfoam.ee product pages (26 Oct 2026). For design work use the maker's current declaration of performance.", ru: "Данные: страницы товаров finnfoam.ee (26.10.2026). При проектировании используйте действующую декларацию характеристик производителя." , lv: "Dati: finnfoam.ee produktu lapas (2026. gada 26. oktobris). Projektēšanā izmantojiet ražotāja aktuālo ekspluatācijas īpašību декларацию." })}</p>
  </SiteLayout>;
}
