import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { PageHero } from "@/components/PageHero";
import { EpsCloseups } from "@/components/EpsCloseups";
import { EnvelopeCutaway } from "@/components/EnvelopeCutaway";
import { SOLUTIONS } from "@/content/solutions";

/** Partner-product solutions that live on their own product pages. */
const PARTNER_CARDS = [
  { to: "/tooted/finnfoam/$slug", slug: "l-plokk-lbs-plaatvundamendile", chip: "Finnfoam L-plokk LBS",
    title: { et: "L-ploki vundamendid", en: "L-block foundations", ru: "Фундаменты из L-блоков", lv: "L-bloku pamati" },
    lede: { et: "Plaatvundamendi servad Finnfoami L-plokkidega — valmis soojustatud raketis ja sokkel ühes.", en: "Slab foundation edges with Finnfoam L-blocks — insulated formwork and plinth in one.", ru: "Края плитного фундамента из L-блоков Finnfoam — утеплённая опалубка и цоколь в одном.", lv: "Plātņu pamatu malas ar Finnfoam L-blokiem — siltināts veidņs un cokols vienā." } },
  { to: "/warmotech/$slug", slug: "pro", chip: "Warmotech PRO / PRO+",
    title: { et: "Aknaprofiilid", en: "Window profiles", ru: "Оконные профили", lv: "Logu profili" },
    lede: { et: "Warmotechi profiilid akna paigaldamiseks soojustuskihti ilma külmasillata.", en: "Warmotech profiles for installing windows in the insulation layer without a thermal bridge.", ru: "Профили Warmotech для установки окна в слой утеплителя без мостика холода.", lv: "Warmotech profili logu uzstādīšanai siltinājuma slānī bez aukstuma tilta." } },
] as const;
import { getProduct } from "@/content/product-specs";
import { useTr } from "@/lib/i18n";
import { seoMeta } from "@/lib/lang-path";
import { BRAND_SHARE_META } from "@/lib/share-image";
import { ArrowRight } from "lucide-react";

export const Route = createFileRoute("/lahendused")({
  head: ({ match }) => ({
    meta: [
      ...seoMeta(match.context.lang, {
        et: ["Lahendused — fassaad, katus, põrand, vundament | Estplast", "Vali soojustus konstruktsiooni järgi: fassaadid, katused, põrandad, karkass, tehnovõrgud ja plaatvundament koos sobivate EPS-plaatidega."],
        en: ["Solutions — facade, roof, floor, foundation | Estplast", "Choose insulation by construction: facades, roofs, floors, framed structures, utility networks and slab foundations, with the matching EPS boards."],
        ru: ["Решения — фасад, крыша, пол, фундамент | Estplast", "Выберите утепление по конструкции: фасады, крыши, полы, каркас, инженерные сети и плитный фундамент с подходящими плитами EPS."],
        lv: ["Risinājumi — fasāde, jumts, grīda, pamati | Estplast", "Izvēlieties siltinājumu pēc konstrukcijas: fasādes, jumti, grīdas, karkass, inženiertīkli un plātņu pamati ar piemērotām EPS plātnēm."],
      }),
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }, ...BRAND_SHARE_META,
    ],
  }),
  component: SolutionsHub,
});

function SolutionsHub() {
  const tr = useTr();
  return <SiteLayout>
    <PageHero variant="plain" size="dense" eyebrow="Estplast"
      title={tr({ et: "Lahendused", en: "Solutions", ru: "Решения", lv: "Risinājumi" })}
      lede={tr({ et: "Vali konstruktsioon — näed sobivaid plaate, tehnilisi andmeid ja juhendeid.", en: "Pick a construction — see the matching boards, technical data and guides.", ru: "Выберите конструкцию — увидите подходящие плиты, технические данные и инструкции.", lv: "Izvēlieties konstrukciju — redzēsiet piemērotās plātnes, tehniskos datus un instrukcijas." })} />
    <section><div className="container-editorial py-6 md:py-8">
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{SOLUTIONS.map((s) => <li key={s.slug} className="min-w-0">
        <Link to="/lahendused/$slug" params={{ slug: s.slug }} className="flex h-full flex-col rounded-sm border-2 border-border p-4 transition-colors hover:border-accent">
          <h2 className="min-w-0 font-display text-xl uppercase leading-tight [overflow-wrap:anywhere]">{tr(s.title)}</h2>
          <p className="mt-1.5 text-sm leading-snug text-body-soft">{tr(s.lede)}</p>
          <p className="mt-3 flex flex-wrap gap-1 text-[11px] font-bold">{s.products.slice(0, 4).map((p) => <span key={p} className="rounded-sm bg-muted px-1.5 py-0.5">{getProduct(p)?.name}</span>)}{s.products.length > 4 && <span className="rounded-sm bg-muted px-1.5 py-0.5">+{s.products.length - 4}</span>}{s.partner && <span className="rounded-sm bg-muted px-1.5 py-0.5">Finnfoam</span>}</p>
          <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-bold text-accent">{tr({ et: "Vaata lahendust", en: "View solution", ru: "Смотреть решение", lv: "Skatīt risinājumu" })}<ArrowRight size={14} aria-hidden /></span>
        </Link></li>)}
        {PARTNER_CARDS.map((c) => <li key={c.slug} className="min-w-0">
          <Link to={c.to} params={{ slug: c.slug }} className="flex h-full flex-col rounded-sm border-2 border-border p-4 transition-colors hover:border-accent">
            <h2 className="min-w-0 font-display text-xl uppercase leading-tight [overflow-wrap:anywhere]">{tr(c.title)}</h2>
            <p className="mt-1.5 text-sm leading-snug text-body-soft">{tr(c.lede)}</p>
            <p className="mt-3 flex flex-wrap gap-1 text-[11px] font-bold"><span className="rounded-sm bg-muted px-1.5 py-0.5">{c.chip}</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-bold text-accent">{tr({ et: "Vaata lahendust", en: "View solution", ru: "Смотреть решение", lv: "Skatīt risinājumu" })}<ArrowRight size={14} aria-hidden /></span>
          </Link></li>)}</ul>
    </div></section>
    <EnvelopeCutaway compact />
    <EpsCloseups compact />
  </SiteLayout>;
}
