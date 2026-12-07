import { seoMeta } from "@/lib/lang-path";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BRAND_SHARE_META } from "@/lib/share-image";
import { SiteLayout } from "@/components/SiteLayout";
import { PageHero, heroButton } from "@/components/PageHero";
import { FinnfoamSubnav, FfFloorCard } from "@/components/FinnfoamSections";
import { useTr } from "@/lib/i18n";
const pirBoard = { url: "/assets/pir/ff-pir-plaat.jpg" } as const;
const handPhoto = { url: "/assets/finnfoam-plaadid-kaes.png" } as const;
const rangePhoto = { url: "/assets/finnfoam-eps-pir-plaadid.png" } as const;
const kontsernMap = { url: "/assets/finnfoam-kontsern-kaart.jpg" } as const;
export const Route = createFileRoute("/tooted/finnfoam")({
  head: ({ match }) => ({ meta: [
    ...seoMeta(match.context.lang, { et: ["Finnfoam soojustus: XPS ja FF-PIR — Estplast", "Finnfoami XPS- ja FF-PIR-soojustusplaadid ning Finnfoam kontserni tutvustus. Estplast kuulub Finnfoam kontserni."], en: ["Finnfoam insulation: XPS and FF-PIR — Estplast", "Finnfoam XPS and FF-PIR insulation boards and an introduction to the Finnfoam group. Estplast is part of the Finnfoam group."], ru: ["Утеплитель Finnfoam: XPS и FF-PIR — Estplast", "Плиты Finnfoam XPS и FF-PIR и концерн Finnfoam. Estplast входит в концерн Finnfoam."], lv: ["Finnfoam siltumizolācija: XPS un FF-PIR — Estplast", "Finnfoam XPS un FF-PIR siltumizolācijas plātnes un Finnfoam koncerna apraksts. Estplast ir daļa no Finnfoam koncerna."] }),
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }, ...BRAND_SHARE_META,
  ] }),
  component: FinnfoamHub,
});

function FinnfoamHub() {
  const tr = useTr();
  const tiles = [
    { to: "/tooted/finnfoam/xps" as const, img: "/images/kasulikku/finnfoam-xps-plaadid.jpg", eyebrow: "Finnfoam · XPS", title: tr({ et: "Pressitud polüstüreen", en: "Extruded polystyrene", ru: "Экструдированный пенополистирол", lv: "Ekstrudētais putupolistirols" }), text: tr({ et: "Veekindlad ja tugevad plaadid vundamendile, pinnasel põrandale, keldriseinale ja pööratud katusele.", en: "Water-resistant, strong boards for foundations, floors on soil, basement walls and inverted roofs.", ru: "Влагостойкие и прочные плиты для фундамента, пола по грунту, стен подвала и инверсионной кровли.", lv: "Ūdensizturīgas, izturīgas plātnes pamatiem, grīdām uz grunts, pagraba sienām un inversajiem jumtiem." }) },
    { to: "/tooted/finnfoam/pir" as const, img: pirBoard.url, eyebrow: "Finnfoam · FF-PIR", title: tr({ et: "PIR-soojustusplaadid", en: "PIR insulation boards", ru: "Плиты PIR", lv: "PIR siltumizolācijas plātnes" }), text: tr({ et: "λD 0,022 W/(m·K): õhem konstruktsioon sama soojapidavusega – seinad, laed, betoonelemendid ja saunad.", en: "λD 0.022 W/(m·K): a thinner build-up for the same insulation – walls, ceilings, concrete elements and saunas.", ru: "λD 0,022 Вт/(м·К): тоньше конструкция при той же теплозащите — стены, потолки, бетонные элементы и сауны.", lv: "λD 0,022 W/(m·K): plānāka konstrukcija ar tādu pašu siltumizolāciju – sienas, griesti, betona elementi un pirtis." }) },
    { to: "/tooted/finnfoam/group" as const, img: kontsernMap.url, eyebrow: "Finnfoam", title: tr({ et: "Finnfoam kontsern", en: "The Finnfoam group", ru: "Концерн Finnfoam", lv: "Finnfoam koncerns" }), text: tr({ et: "Soome pereettevõte aastast 1982, tehased viies riigis. Estplast kuulub kontserni.", en: "A Finnish family company since 1982 with plants in five countries. Estplast is part of the group.", ru: "Финская семейная компания с 1982 года, заводы в пяти странах. Estplast входит в концерн.", lv: "Somu ģimenes uzņēmums kopš 1982. gada ar rūpnīcām piecās valstīs. Estplast ir koncerna daļa." }) },
  ];
  return <SiteLayout>
    <PageHero variant="photo" eyebrow="Finnfoam" title="Finnfoam"
      lede={tr({ et: "Estplast kuulub Finnfoam kontserni. Lisaks oma EPS-plaatidele pakume Finnfoami XPS- ja FF-PIR-soojustust.", en: "Estplast is part of the Finnfoam group. Alongside our own EPS boards we supply Finnfoam XPS and FF-PIR insulation.", ru: "Estplast входит в концерн Finnfoam. Помимо собственных плит EPS мы поставляем утеплитель Finnfoam XPS и FF-PIR.", lv: "Estplast ir daļa no Finnfoam koncerna. Papildus savām EPS plātnēm piedāvājam Finnfoam XPS un FF-PIR siltumizolāciju." })}
      image={{ src: "/images/hero/finnfoam-vundament.jpg", alt: tr({ et: "Rohekad XPS-plaadid maja vundamendil", en: "Green XPS boards on a house foundation", ru: "Зелёные плиты XPS на фундаменте дома", lv: "Zaļas XPS plāksnes uz mājas pamatiem" }), position: "70% center" }}
      actions={<>
        <Link to="/kontakt" className={heroButton("photo", "primary")}>{tr({ et: "Küsi pakkumist", en: "Request a quote", ru: "Запросить цену", lv: "Pieprasīt cenu" })}</Link>
        <Link to="/andmed/$brand" params={{ brand: "finnfoam" }} className={heroButton("photo", "secondary")}>{tr({ et: "Kõik tooted · andmed", en: "All products · data", ru: "Все товары · данные", lv: "Visi produkti · dati" })}</Link>
      </>}
    />
    <FinnfoamSubnav current="hub" />
    <section className="border-b-2 border-border bg-muted/40"><div className="container-editorial grid gap-5 py-12 md:grid-cols-3 md:py-16">
      {tiles.map((t) => <Link key={t.to} to={t.to} className="group flex min-w-0 flex-col overflow-hidden rounded-sm border-2 border-border bg-card hover:border-accent">
        <img src={t.img} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover" />
        <div className="flex flex-1 flex-col p-5">
          <p className="text-sm font-bold uppercase text-accent">{t.eyebrow}</p>
          <h2 className="mt-1 font-display text-2xl uppercase group-hover:underline">{t.title}</h2>
          <p className="mt-2 flex-1 text-base">{t.text}</p>
          <span className="mt-4 font-bold uppercase">{tr({ et: "Vaata →", en: "View →", ru: "Смотреть →", lv: "Skatīt →" })}</span>
        </div>
      </Link>)}
    </div></section>
    <section className="border-b-2 border-border"><div className="container-editorial grid gap-5 py-10 md:grid-cols-2">
      {[{ src: handPhoto.url, alt: tr({ et: "Finnfoami grafiit-EPS, XPS, FF-PIR ja valge EPS plaat virnas", en: "Finnfoam graphite EPS, XPS, FF-PIR and white EPS boards stacked", ru: "Плиты Finnfoam: графитовый EPS, XPS, FF-PIR и белый EPS", lv: "Finnfoam grafīta EPS, XPS, FF-PIR un baltā EPS plātnes" }) },
        { src: rangePhoto.url, alt: tr({ et: "Valge EPS, grafiit-EPS ja FF-PIR plaadid kõrvuti", en: "White EPS, graphite EPS and FF-PIR boards side by side", ru: "Белый EPS, графитовый EPS и FF-PIR рядом", lv: "Baltā EPS, grafīta EPS un FF-PIR plātnes blakus" }) }].map((i) =>
        <img key={i.src} src={i.src} alt={i.alt} loading="lazy" width={1024} height={1024} className="aspect-square w-full rounded-sm border-2 border-border object-cover" />)}
    </div></section>
    <FfFloorCard />
  </SiteLayout>;
}
