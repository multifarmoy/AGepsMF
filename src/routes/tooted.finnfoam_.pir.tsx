import { seoMeta } from "@/lib/lang-path";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { PageHero, heroButton } from "@/components/PageHero";
import { FinnfoamSubnav, PirGuidesAndDocs } from "@/components/FinnfoamSections";
import { FinnfoamCardActions, FinnfoamProductImage } from "@/components/FinnfoamProductCard";
import { finnfoamPir, PIR_FACING } from "@/content/finnfoam-pir";
import { FINNFOAM_PIR_IMAGES } from "@/content/finnfoam-product-images";
import { useTr } from "@/lib/i18n";
const pirBoard = { url: "/assets/pir/ff-pir-plaat.jpg" } as const;
const pirWall = { url: "/assets/pir/oonessein-paigaldus.jpg" } as const;
export const Route = createFileRoute("/tooted/finnfoam_/pir")({
  head: ({ match }) => ({ meta: [
    ...seoMeta(match.context.lang, { et: ["Finnfoam FF-PIR soojustusplaadid — Estplast", "FF-PIR plaadid λD 0,022 W/(m·K): alumiinium-, plast-, kips- ja bituumenpinnaga ning tuletõkkeplaadid. Mõõdud, tuleklassid, DoP ja paigaldusjuhend."], en: ["Finnfoam FF-PIR insulation boards — Estplast", "FF-PIR boards λD 0.022 W/(m·K): aluminium, plastic, gypsum and bitumen faced, and fire-protection boards. Sizes, fire classes, DoPs and installation guide."], ru: ["Плиты Finnfoam FF-PIR — Estplast", "Плиты FF-PIR λD 0,022 Вт/(м·К): с алюминиевой, пластиковой, гипсовой и битумной облицовкой, огнезащитные плиты. Размеры, классы, декларации и инструкция."], lv: ["Finnfoam FF-PIR siltumizolācijas plātnes — Estplast", "FF-PIR plātnes λD 0,022 W/(m·K): ar alumīnija, plastmasas, ģipša un bitumena virsmu, ugunsdrošās plātnes. Izmēri, ugunsdrošības klases, DoP un montāžas instrukcija."] }),
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: PirPage,
});

function PirPage() {
  const tr = useTr();
  const dash = "–";
  return <SiteLayout>
    <div className="[&_[data-hero]>.container-editorial]:py-8 desktop:[&_[data-hero]>.container-editorial]:py-5 [&_h1]:mt-3 [&_h1]:!text-3xl desktop:[&_h1]:!text-xl [&_[data-hero]_p]:mt-4 [&_[data-hero]_p]:text-sm [&_[data-hero]_.fade-up-delay-2.flex]:mt-5">
      <PageHero size="compact" variant="photo" wordmark={false} eyebrow="Finnfoam · FF-PIR"
        title={tr({ et: "PIR-soojustus", en: "PIR insulation", ru: "Утеплитель PIR", lv: "PIR siltumizolācija" })}
        lede={tr({ et: "Polüisotsüanuraatvahust plaadid soojusjuhtivusega λD 0,022 W/(m·K) – sama soojapidavus õhema kihiga.", en: "Polyisocyanurate foam boards with thermal conductivity λD 0.022 W/(m·K) – the same insulation with a thinner layer.", ru: "Плиты из полиизоцианурата с теплопроводностью λD 0,022 Вт/(м·К) — та же теплозащита при меньшей толщине.", lv: "Poliizocianurāta putu plātnes ar siltumvadītspēju λD 0,022 W/(m·K) – tāda pati siltumizolācija ar plānāku slāni." })}
        image={{ src: pirBoard.url, alt: tr({ et: "FF-PIR soojustusplaat", en: "FF-PIR insulation board", ru: "Плита FF-PIR", lv: "FF-PIR siltumizolācijas plātne" }), position: "center" }}
        actions={<>
          <Button asChild className="h-auto min-h-10 whitespace-normal bg-band-foreground px-4 py-2 text-sm font-bold text-band hover:bg-band-foreground/90"><Link to="/kontakt">{tr({ et: "Küsi pakkumist", en: "Request a quote", ru: "Запросить цену", lv: "Pieprasīt cenu" })}</Link></Button>
          <Link to="/tooted/finnfoam/pir/paigaldusjuhend" className={`${heroButton("photo", "secondary")} !min-h-10 !px-4 !py-2 !text-sm`}>{tr({ et: "Paigaldusjuhend", en: "Installation guide", ru: "Инструкция по монтажу", lv: "Montāžas instrukcija" })}</Link>
        </>}
      />
    </div>
    <FinnfoamSubnav current="pir" />
    <section className="border-b-2 border-border"><div className="container-editorial grid items-center gap-4 py-8 md:grid-cols-2 md:py-10">
      <div className="min-w-0">
        <h2 className="font-display text-2xl uppercase">{tr({ et: "Mis on PIR?", en: "What is PIR?", ru: "Что такое PIR?", lv: "Kas ir PIR?" })}</h2>
        <p className="mt-3 text-sm leading-relaxed">{tr({ et: "FF-PIR on üks energiatõhusamaid soojustusmaterjale turul. Plaatide pinnad on kaetud laminaadiga – alumiiniumi, plasti, kipsi või bituumeniga – vastavalt kasutuskohale. Õhuke ja tihe konstruktsioon jätab rohkem elamispinda, mistõttu sobib FF-PIR madala energiakuluga, passiiv- ja nullenergiahoonetesse.", en: "FF-PIR is one of the most energy-efficient insulation materials on the market. The board faces are laminated – aluminium, plastic, gypsum or bitumen – to suit the application. A thin, tight build-up leaves more living space, which makes FF-PIR a fit for low-energy, passive and zero-energy buildings.", ru: "FF-PIR — один из самых энергоэффективных утеплителей на рынке. Поверхности плит покрыты ламинатом — алюминием, пластиком, гипсом или битумом — в зависимости от применения. Тонкая и плотная конструкция оставляет больше жилой площади, поэтому FF-PIR подходит для низкоэнергетических, пассивных и нулевых домов.", lv: "FF-PIR ir viens no energoefektīvākajiem siltumizolācijas materiāliem tirgū. Plātņu virsmas ir laminētas – ar alumīniju, plastmasu, ģipsi vai bitumenu – atbilstoši lietojumam. Plāna un blīva konstrukcija atstāj vairāk dzīvojamās platības, tāpēc FF-PIR der zema enerģijas patēriņa, pasīvajām un nulles enerģijas ēkām." })}</p>
        <p className="mt-3 text-sm leading-relaxed">{tr({ et: "FF-PIR on registreeritud Rootsi ehitustoodete hindamissüsteemides BVD, BASTA, Sunda Hus, BREEAM ja LEED ning heaks kiidetud Põhjamaade keskkonnamärgisega „Luik“ ehitistes.", en: "FF-PIR is registered in the Swedish building product assessment systems BVD, BASTA, Sunda Hus, BREEAM and LEED, and approved for Nordic Swan Ecolabel buildings.", ru: "FF-PIR зарегистрирован в шведских системах оценки стройматериалов BVD, BASTA, Sunda Hus, BREEAM и LEED и одобрен для зданий с северным экознаком «Лебедь».", lv: "FF-PIR ir reģistrēts Zviedrijas būvizstrādājumu vērtēšanas sistēmās BVD, BASTA, Sunda Hus, BREEAM un LEED un apstiprināts ēkām ar Ziemeļvalstu ekomarķējumu “Gulbis”." })}</p>
      </div>
      <img src={pirWall.url} alt={tr({ et: "FF-PIR plaatide paigaldus betoonelemendil", en: "Installing FF-PIR boards on a concrete element", ru: "Монтаж плит FF-PIR на бетонный элемент", lv: "FF-PIR plātņu montāža uz betona elementa" })} loading="lazy" className="aspect-[16/9] w-full min-w-0 rounded-sm border-2 border-border bg-card object-contain" />
    </div></section>
    <section className="border-b-2 border-border bg-muted/40 dashed-bg"><div className="container-editorial py-8 md:py-10">
      <div className="grid items-stretch gap-4 md:grid-cols-2 xl:grid-cols-3">
        {finnfoamPir.map((p) => <article key={p.id} id={p.id} className="flex h-full min-w-0 flex-col rounded-sm border-2 border-border bg-card p-3 transition-colors hover:border-accent">
          <FinnfoamProductImage src={FINNFOAM_PIR_IMAGES[p.id] ?? pirBoard.url} name={p.name} />
          <p className="text-sm font-bold uppercase text-accent">{tr(PIR_FACING[p.facing])}</p>
          <h3 className="mt-1 font-display text-lg uppercase leading-tight sm:text-xl"><Link to="/tooted/finnfoam/pir/$id" params={{ id: p.id }} className="hover:underline">{p.name}</Link></h3>
          <dl className="mt-3 grid flex-1 grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-x-3 gap-y-1.5 text-xs leading-relaxed [&_dd]:break-words">
            <dt className="font-semibold">λD</dt><dd>{p.lambdaD} W/(m·K)</dd>
            <dt className="font-semibold">{tr({ et: "Survetugevus", en: "Compressive strength", ru: "Прочность на сжатие", lv: "Spiedes stiprība" })}</dt><dd>{p.compressionKPa ? `${p.compressionKPa} kPa` : dash}</dd>
            <dt className="font-semibold">{tr({ et: "Tuleklass", en: "Fire class", ru: "Класс пожарной опасности", lv: "Ugunsreakcijas klase" })}</dt><dd>{p.fireClass ?? dash}</dd>
            <dt className="font-semibold">{tr({ et: "Mõõdud", en: "Size", ru: "Размеры", lv: "Izmēri" })}</dt><dd>{p.length} × {p.width} mm</dd>
            <dt className="font-semibold">{tr({ et: "Paksused", en: "Thicknesses", ru: "Толщины", lv: "Biezumi" })}</dt><dd>{p.thicknesses} mm</dd>
          </dl>
          <FinnfoamCardActions
            detailLink={<Link to="/tooted/finnfoam/pir/$id" params={{ id: p.id }}>{tr({ et: "Loe lähemalt →", en: "Read more →", ru: "Подробнее →", lv: "Lasīt vairāk →" })}</Link>}
            priceLink={<Link to="/kontakt">{tr({ et: "Küsi hinda", en: "Ask for price", ru: "Узнать цену", lv: "Jautāt cenu" })}</Link>}
            dopUrl={p.dopUrl}
            sourceUrl={p.sourceUrl}
          />
        </article>)}
      </div>
    </div></section>
    <PirGuidesAndDocs />
  </SiteLayout>;
}
