import { seoMeta } from "@/lib/lang-path";
import { EpsDataLink } from "@/components/EpsDataLink";
import { BRAND_SHARE_META } from "@/lib/share-image";
import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { PageHero } from "@/components/PageHero";
import { useT, useTr } from "@/lib/i18n";
import { Link } from "@tanstack/react-router";
import { productCatalogue } from "@/content/product-specs";
import { GUIDES, guideMarkdownFile } from "@/lib/guides.functions";

export const Route = createFileRoute("/documentation")({
  head: ({ match }) => ({
    meta: [
      ...seoMeta(match.context.lang, { et: ["Dokumendid — Estplast", "Tootedeklaratsioonid, tehnilised lehed, sertifikaadid ja projekteerimisjuhendid."], en: ["Documents — Estplast", "Declarations of performance, technical data sheets, certificates and design guides."], ru: ["Документы — Estplast", "Декларации характеристик, технические листы, сертификаты и руководства по проектированию."] }),
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }, ...BRAND_SHARE_META,
    ],
  }),
  component: DocsPage,
});

function DocsPage() {
  const { t } = useT();
  const tr = useTr();
  return (
    <SiteLayout>
      <PageHero
        variant="plain"
        eyebrow={t.docsPage.eyebrow}
        title={t.docsPage.title}
        lede={tr({ et: "Tootja tehnilised lehed ja toimivusdeklaratsioonid. Vali toode, et vaadata mõõte, λ-väärtust ja dokumente.", en: "Manufacturer data sheets and declarations of performance. Pick a product to see sizes, λ value and documents.", ru: "Технические листы и декларации характеристик. Выберите товар, чтобы увидеть размеры, значение λ и документы." })}
      />

      <section>
        <div className="container-editorial py-20">
          <ul className="divide-y divide-border border-y border-border">{productCatalogue.map((product) => <li key={product.slug} className="flex flex-wrap items-center justify-between gap-4 py-5"><Link to="/products/$slug" params={{ slug: product.slug }} className="font-display text-xl hover:text-accent">{product.name}</Link><div className="flex flex-wrap gap-5 text-base font-bold text-accent"><Link to="/products/$slug" params={{ slug: product.slug }} className="underline">{tr({ et: "Tehniline leht →", en: "Data sheet →", ru: "Технический лист →" })}</Link><Link to="/sertifikaadid/$slug" params={{ slug: product.slug }} className="underline">{tr({ et: "Toimivusdeklaratsioon →", en: "Declaration of performance →", ru: "Декларация характеристик →", lv: "Ekspluatācijas īpašību deklarācija →" })}</Link><Link to="/andmed/$brand" params={{ brand: "estplast-eps" }} className="underline">{tr({ et: "Andmetabel →", en: "Data table →", ru: "Таблица данных →" })}</Link></div></li>)}</ul>
          <h2 className="mt-14 font-display text-[clamp(1.5rem,8vw,1.875rem)] uppercase break-words md:text-3xl">{tr({ et: "Tehnilised andmed", en: "Technical data", ru: "Технические данные" })}</h2>
          <ul className="mt-6 divide-y divide-border border-y border-border">{(["estplast-eps", "finnfoam", "warmotech"] as const).map((b) => <li key={b} className="flex flex-wrap items-center justify-between gap-4 py-5"><Link to="/andmed/$brand" params={{ brand: b }} className="font-display text-xl hover:text-accent">{b === "estplast-eps" ? "Estplast EPS" : b === "finnfoam" ? "Finnfoam" : "Warmotech"}</Link><div className="flex flex-wrap gap-5 text-base font-bold text-accent"><Link to="/andmed/$brand" params={{ brand: b }} className="underline">HTML →</Link><a href={`/data/${b}.md`} download className="underline">MD ↓</a></div></li>)}</ul>
          <h2 className="mt-14 font-display text-[clamp(1.5rem,8vw,1.875rem)] uppercase break-words md:text-3xl">{tr({ et: "Deklaratsioonid, juhendid ja uuringud", en: "Declarations, guides and studies", ru: "Декларации, инструкции и исследования" })}</h2>
          <ul className="mt-6 divide-y divide-border border-y border-border">{Object.entries(GUIDES).map(([slug, g]) => <li key={slug} className="flex flex-wrap items-center justify-between gap-4 py-5"><Link to="/kasulikku/$slug" params={{ slug }} className="min-w-0 flex-1 basis-full text-lg break-words hover:text-accent sm:basis-auto">{g.title}</Link><div className="flex flex-wrap gap-5 text-base font-bold text-accent"><Link to="/kasulikku/$slug" params={{ slug }} className="underline">HTML →</Link><a href={guideMarkdownFile(slug)} download={`${slug}.md`} className="underline">MD ↓</a>{g.pdf && <a href={g.pdf} download className="underline">PDF ↓</a>}</div></li>)}</ul>
          <div className="mt-10 flex flex-wrap gap-6 text-lg font-bold text-accent"><Link to="/kasulikku" hash="juhendmaterjalid" className="underline">{tr({ et: "Sõlmjoonised (DWG, PDF, SVG) →", en: "Detail drawings (DWG, PDF, SVG) →", ru: "Узловые чертежи (DWG, PDF, SVG) →" })}</Link></div>
        </div>
      </section>
    <EpsDataLink />
    </SiteLayout>
  );
}
