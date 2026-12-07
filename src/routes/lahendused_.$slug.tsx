import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { PageHero } from "@/components/PageHero";
import { getSolution } from "@/content/solutions";
import { getProduct } from "@/content/product-specs";
import { SOLUTION_DRAWINGS } from "@/content/solution-drawings";
import { SOLUTION_PHOTOS } from "@/content/solution-photos";
import { useT, useTr } from "@/lib/i18n";
import { seoMeta } from "@/lib/lang-path";
import { BRAND_SHARE_META } from "@/lib/share-image";
import { ArrowUpRight, Calculator, Scale } from "lucide-react";

export const Route = createFileRoute("/lahendused_/$slug")({
  loader: ({ params }) => { const s = getSolution(params.slug); if (!s) throw notFound(); return { slug: s.slug }; },
  head: ({ loaderData, match }) => {
    const s = loaderData ? getSolution(loaderData.slug) : undefined;
    if (!s) return { meta: [{ title: "Lahendus pole saadaval — Estplast" }, { name: "robots", content: "noindex" }] };
    const d = (t: string, l: string) => [`${t} — ${l === "et" ? "soojustus EPS-plaatidega" : l === "ru" ? "утепление плитами EPS" : l === "lv" ? "siltināšana ar EPS plātnēm" : "insulation with EPS boards"} | Estplast`, s.lede[l as "et"]] as const;
    return { meta: [...seoMeta(match.context.lang, { et: d(s.title.et, "et"), en: d(s.title.en, "en"), ru: d(s.title.ru, "ru"), lv: d(s.title.lv, "lv") }), { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary_large_image" }, ...BRAND_SHARE_META] };
  },
  component: SolutionPage,
  notFoundComponent: () => <SiteLayout><div className="container-editorial py-20"><h1 className="font-display text-3xl">Lahendust ei leitud</h1><Link to="/lahendused" className="mt-4 inline-block underline">← Lahendused</Link></div></SiteLayout>,
  errorComponent: () => <SiteLayout><div className="container-editorial py-20"><h1 className="font-display text-3xl">Lehte ei õnnestunud laadida</h1></div></SiteLayout>,
});

function SolutionPage() {
  const { slug } = Route.useLoaderData();
  const s = getSolution(slug);
  const tr = useTr();
  const { lang } = useT();
  if (!s) throw notFound();
  const articleLang = lang === "fi" ? "en" : lang;
  const html = s.html[articleLang];
  const products = s.products.map(getProduct).filter((p) => p !== undefined);
  return <SiteLayout>
    <PageHero variant="plain" size="compact"
      eyebrow={tr({ et: "Lahendus", en: "Solution", ru: "Решение", lv: "Risinājums" })}
      title={tr(s.title)} lede={tr(s.lede)} />
    <section><div className="container-editorial grid gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="min-w-0">
        {(SOLUTION_PHOTOS[slug] ?? []).length > 0 && <div className={`mb-8 grid gap-4 ${SOLUTION_PHOTOS[slug]!.length > 1 ? "sm:grid-cols-2" : ""}`}>{SOLUTION_PHOTOS[slug]!.map((ph, i) => <figure key={ph.src} className="min-w-0">
          <img src={ph.src} alt={tr(ph.alt)} width={1200} height={800} loading={i === 0 ? "eager" : "lazy"} className="aspect-[3/2] w-full rounded-sm border-2 border-border bg-muted object-cover" />
          <figcaption className="mt-1 text-xs text-muted-foreground">{tr(ph.alt)} · {tr({ et: "illustratsioon", en: "illustration", ru: "иллюстрация", lv: "ilustrācija" })}</figcaption>
        </figure>)}</div>}
        <article lang={articleLang} className="data-doc guide-article" dangerouslySetInnerHTML={{ __html: html }} />
        {(SOLUTION_DRAWINGS[slug] ?? []).length > 0 && <section className="mt-12">
          <h2 className="font-display text-2xl uppercase">{tr({ et: "Sõlmjoonised", en: "Detail drawings", ru: "Узловые чертежи", lv: "Mezglu rasējumi" })}</h2>
          {lang !== "et" && <p className="mt-1 text-sm text-muted-foreground">{tr({ et: "", en: "Drawings are labelled in Estonian.", ru: "Подписи на чертежах на эстонском языке.", lv: "Rasējumu uzraksti ir igauņu valodā." })}</p>}
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">{SOLUTION_DRAWINGS[slug]!.map((d) => <li key={d.svg} className="min-w-0 rounded-sm border-2 border-border bg-white p-2 hover:border-accent">
            <a href={d.svg} target="_blank" rel="noopener" className="block"><img src={d.svg} alt={d.name} loading="lazy" width={595} height={842} className="aspect-[3/4] w-full object-contain" /></a>
            <div className="mt-2 flex items-start justify-between gap-2 text-sm text-neutral-900"><span className="min-w-0 font-bold">{d.name}</span><a href={d.pdf} target="_blank" rel="noopener" className="shrink-0 underline">PDF</a></div>
          </li>)}</ul>
        </section>}
      </div>
      <aside className="min-w-0 space-y-6">
        {products.length > 0 && <div><h2 className="font-display text-2xl uppercase">{tr({ et: "Sobivad tooted", en: "Suitable products", ru: "Подходящие продукты", lv: "Piemēroti produkti" })}</h2>
          <ul className="mt-4 grid gap-2">{products.map((p) => <li key={p.slug}><Link to="/products/$slug" params={{ slug: p.slug }} className="flex items-center justify-between gap-3 rounded-sm border-2 border-border p-3 hover:border-accent"><span className="min-w-0"><b className="block">{p.name}</b><span className="text-sm text-muted-foreground">λD ≤ {p.lambda} · ≥ {p.compression} kPa · {p.dimensions} mm</span></span><ArrowUpRight size={18} className="shrink-0" aria-hidden /></Link></li>)}</ul></div>}
        {s.partner && <Link to={s.partner.to} className="flex items-center justify-between gap-3 rounded-sm border-2 border-border p-3 font-bold hover:border-accent">{tr(s.partner.label)}<ArrowUpRight size={18} aria-hidden /></Link>}
        <div className="grid gap-2">
          <Link to="/kalkulaator" search={{ material: undefined }} className="inline-flex min-h-11 items-center gap-2 rounded-sm bg-band px-4 py-2 font-bold text-band-foreground"><Calculator size={18} aria-hidden />{tr({ et: "Arvuta kogused", en: "Calculate quantities", ru: "Рассчитать количество", lv: "Aprēķināt daudzumu" })}</Link>
          {products[0] && <Link to="/vordlus" search={{ p: products[0].slug }} className="inline-flex min-h-11 items-center gap-2 rounded-sm border-2 border-border px-4 py-2 font-bold hover:border-accent"><Scale size={18} aria-hidden />{tr({ et: "Võrdle plaate", en: "Compare boards", ru: "Сравнить плиты", lv: "Salīdzināt plātnes" })}</Link>}
          <Link to="/kasulikku" hash="juhendmaterjalid" className="inline-flex min-h-11 items-center gap-2 rounded-sm border-2 border-border px-4 py-2 font-bold hover:border-accent">{tr({ et: "Paigaldusjuhendid", en: "Installation guides", ru: "Инструкции по монтажу", lv: "Montāžas instrukcijas" })}</Link>
        </div>
      </aside>
    </div></section>
  </SiteLayout>;
}
