import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { PageHero } from "@/components/PageHero";
import { DECLARATIONS } from "@/content/certificates";
import { declarationCopy } from "@/content/declaration-copy";
import { useT, useTr } from "@/lib/i18n";
import { seoMeta } from "@/lib/lang-path";
import { BRAND_SHARE_META } from "@/lib/share-image";
import { Download } from "lucide-react";

export const Route = createFileRoute("/sertifikaadid")({
  head: ({ match }) => ({
    meta: [
      ...seoMeta(match.context.lang, {
        et: ["Sertifikaadid ja toimivusdeklaratsioonid (DoP) | Estplast", "Estplasti EPS-toodete toimivusdeklaratsioonid PDF-failidena: EPS 60 kuni EPS 250, Silver, Fassaad ja Perimeeter tooted."],
        en: ["Certificates and declarations of performance (DoP) | Estplast", "Declarations of performance for Estplast EPS products as PDF files: EPS 60 to EPS 250, Silver, Facade and Perimeter boards."],
        ru: ["Сертификаты и декларации характеристик (DoP) | Estplast", "Декларации характеристик продукции Estplast EPS в PDF: от EPS 60 до EPS 250, Silver, Fassaad и Perimeeter."],
        lv: ["Sertifikāti un ekspluatācijas īpašību deklarācijas (DoP) | Estplast", "Estplast EPS produktu ekspluatācijas īpašību deklarācijas PDF formātā: no EPS 60 līdz EPS 250, Silver, Fassaad un Perimeeter."],
      }),
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }, ...BRAND_SHARE_META,
    ],
  }),
  component: CertificatesPage,
});

function CertificatesPage() {
  const tr = useTr();
  const { lang } = useT();
  const row = "flex flex-wrap items-center justify-between gap-3 py-4";
  return <SiteLayout>
    <PageHero variant="plain" size="compact" eyebrow="Estplast"
      title={tr(declarationCopy.all)}
      lede={tr({ et: "EPS-toodete toimivusdeklaratsioonid (DoP) PDF-failidena.", en: "Declarations of performance (DoP) for our EPS products as PDF files.", ru: "Декларации характеристик (DoP) продукции EPS в формате PDF.", lv: "EPS produktu ekspluatācijas īpašību deklarācijas (DoP) PDF formātā." })}
      actions={<a href={`/sertifikaadid.md?lang=${lang}`} className="font-bold underline">Markdown ↗</a>} />
    <section><div className="container-editorial grid gap-12 py-10 lg:grid-cols-2">
      <div className="min-w-0"><h2 className="font-display text-2xl uppercase">{tr({ et: "Toodete kaupa", en: "By product", ru: "По продуктам", lv: "Pēc produkta" })}</h2>
        <ul className="mt-4 divide-y divide-border border-y border-border">{DECLARATIONS.filter((d) => d.productSlug).map((d) => <li key={d.slug} className={row}>
          <Link to="/sertifikaadid/$slug" params={{ slug: d.slug }} className="min-w-0 text-lg hover:text-accent">{d.declaredName}<span className="mt-1 block text-sm text-body-soft">{d.number}</span></Link>
          <a href={d.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-bold text-accent underline"><Download size={16} aria-hidden />DoP · PDF</a>
        </li>)}</ul></div>
      <div className="min-w-0"><h2 className="font-display text-2xl uppercase">{tr({ et: "Nummerdatud deklaratsioonid", en: "Numbered declarations", ru: "Нумерованные декларации", lv: "Numurētās deklarācijas" })}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{tr({ et: "Loetelu nagu varasemal sertifikaatide lehel; osa klasse (nt EPS 50, EPS 70 Fassaad) ei ole praegu tootelehtedel.", en: "List as on the earlier certificates page; some grades (e.g. EPS 50, EPS 70 Fassaad) are not on current product pages.", ru: "Список как на прежней странице сертификатов; часть марок (напр. EPS 50, EPS 70 Fassaad) сейчас не представлена на страницах продуктов.", lv: "Saraksts kā iepriekšējā sertifikātu lapā; dažas markas (piem., EPS 50, EPS 70 Fassaad) pašlaik nav produktu lapās." })}</p>
        <ul className="mt-4 divide-y divide-border border-y border-border">{DECLARATIONS.filter((d) => !d.productSlug).map((d) => <li key={d.slug} className={row}>
          <Link to="/sertifikaadid/$slug" params={{ slug: d.slug }} className="min-w-0 break-words hover:text-accent">{d.declaredName}<span className="mt-1 block text-sm text-body-soft">{d.number}</span></Link>
          <a href={d.url} target="_blank" rel="noreferrer" className="text-sm font-bold text-accent underline">PDF</a>
        </li>)}</ul></div>
    </div></section>
  </SiteLayout>;
}
