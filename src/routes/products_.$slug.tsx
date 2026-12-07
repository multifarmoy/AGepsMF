import { EpsDataLink } from "@/components/EpsDataLink";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { PageHero } from "@/components/PageHero";
import { Button } from "@/components/ui/button";
import { getProduct, thermalResistance } from "@/content/product-specs";
import { productsQueryOptions, toEpsView } from "@/lib/products.pb";
import { ProductQuoteForm } from "@/components/ProductQuoteForm";
import { useT, useTr } from "@/lib/i18n";
import { content } from "@/content/content";
import { contentLv } from "@/content/content.lv";
import { SITE, langPath } from "@/lib/lang-path";
import { Download, ArrowUpRight } from "lucide-react";
import { PRODUCT_TECH, productIntro, similarProducts } from "@/content/product-extra";
import { solutionsFor } from "@/content/solutions";
import { dopFor } from "@/content/certificates";
import { ThermalSection } from "@/components/ThermalSection";

export const Route = createFileRoute("/products_/$slug")({
  validateSearch: (s: Record<string, unknown>): { paring?: 1 } => (s["paring"] === 1 || s["paring"] === "1" ? { paring: 1 } : {}),
  loader: async ({ params, context }) => {
    const all = await context.queryClient.ensureQueryData(productsQueryOptions);
    const pbMatch = all.find((p) => p.brand === "eps" && p.slug === params.slug);
    const product = pbMatch ? toEpsView(pbMatch) : getProduct(params.slug);
    if (!product) throw notFound();
    return product;
  },
  head: ({ loaderData: product, match }) => {
    if (!product) return { meta: [{ title: "Toode pole saadaval — Estplast" }, { name: "robots", content: "noindex" }] };
    const lang = match.context.lang;
    const use = (lang === "lv" ? contentLv : content[lang]).productUse[product.slug] ?? product.use;
    const T = {
      et: [`${product.name} — Estplast soojustusplaat`, `${product.name}: ${use}. λ ≤ ${product.lambda} W/(m·K), survetugevus ≥ ${product.compression} kPa. Tehniline leht, mõõdud ja hinnapäring.`],
      en: [`${product.name} — Estplast insulation board`, `${product.name}: ${use}. λ ≤ ${product.lambda} W/(m·K), compressive strength ≥ ${product.compression} kPa. Data sheet, sizes and price enquiry.`],
      ru: [`${product.name} — теплоизоляционная плита Estplast`, `${product.name}: ${use}. λ ≤ ${product.lambda} Вт/(м·К), прочность на сжатие ≥ ${product.compression} кПа. Технический лист, размеры и запрос цены.`],
      lv: [`${product.name} — Estplast siltumizolācijas plāksne`, `${product.name}: ${use}. λ ≤ ${product.lambda} W/(m·K), spiedes izturība ≥ ${product.compression} kPa. Tehniskā lapa, izmēri un cenas pieprasījums.`],
    } as const;
    const [title, description] = T[lang];
    const url = `${SITE}${langPath(lang, `/products/${product.slug}`)}`;
    const imageMeta = product.img.startsWith("https://") ? [{ property: "og:image", content: product.img }, { name: "twitter:image", content: product.img }] : [];
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...imageMeta,
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: product.name,
            description,
            image: product.img,
            url,
            inLanguage: lang,
            brand: { "@type": "Brand", name: "Estplast" },
            additionalProperty: [
              { "@type": "PropertyValue", name: "Thermal conductivity", value: product.lambda, unitText: "W/(m·K)" },
              { "@type": "PropertyValue", name: "Compressive stress at 10% deformation", value: product.compression, unitText: "kPa" },
            ],
          }),
        },
      ],
    };
  },
  component: ProductPage,
});

function ProductPage() {
  const product = Route.useLoaderData();
  const [quote, setQuote] = useState(Route.useSearch().paring === 1);
  const tr = useTr();
  const { t, lang } = useT();
  const tech = PRODUCT_TECH[product.slug];
  const intro = productIntro(product.slug, lang);
  const similar = similarProducts(product.slug).flatMap((v) => {
    const p = getProduct(v.slug);
    return p ? [{ ...v, product: p }] : [];
  });
  const solutions = solutionsFor(product.slug);
  const dop = dopFor(product.slug);
  const thermalMm = product.thicknesses.includes(100) ? 100 : product.thicknesses[product.thicknesses.length - 1] ?? 100;
  const use = t.productUse[product.slug] ?? product.use;
  const summary = `${product.name}\nKasutus: ${product.use}\nλ ≤ ${product.lambda} W/(m·K)\nTehniline leht: ${product.technicalPdf}\nKogus, paksus ja tarne täpsustatakse päringus.`;

  return (
    <SiteLayout>
      <PageHero
        variant="photo"
        size="compact"
        eyebrow="Estplast EPS"
        title={product.name}
        lede={use}
        image={{ src: "/images/hero/eps-plaadid.jpg", alt: "" }}
        actions={
          <Button
            onClick={() => setQuote(true)}
            className="h-auto min-h-12 whitespace-normal bg-band-foreground px-5 py-3 font-bold uppercase text-band hover:bg-band-foreground/90"
          >
            {tr({ et: "Küsi pakkumist", en: "Request a quote", ru: "Запросить предложение", lv: "Pieprasīt piedāvājumu" })}
          </Button>
        }
      />
      <section>
        <div className="container-editorial grid gap-10 py-10 md:grid-cols-2 md:py-16">
          <div className="min-w-0">
            <img src={product.img} alt={product.name} width={600} height={600} className="aspect-square w-full bg-muted object-contain" />
            <ThermalSection name={product.name} lambda={product.lambda} mm={thermalMm} />
          </div>
          <div className="min-w-0">
            {intro && <p className="mb-8 whitespace-pre-line text-lg leading-relaxed">{intro}</p>}
            <p className="text-sm font-bold uppercase text-accent">
              {tr({ et: "Tehnilised andmed", en: "Technical data", ru: "Технические данные", lv: "Tehniskie dati" })}
            </p>
            <div
              className="mt-4 max-w-full overflow-x-auto border border-border"
              tabIndex={0}
              role="region"
              aria-label={tr({
                et: "Tehnilised näitajad ja katsemeetodid",
                en: "Technical properties and test methods",
                ru: "Технические показатели и методы испытаний",
                lv: "Tehniskie rādītāji un testēšanas metodes",
              })}
            >
              <table className="w-full border-collapse text-base">
                <thead className="bg-accent text-accent-foreground">
                  <tr>
                    {[
                      tr({ et: "Näitaja", en: "Property", ru: "Показатель", lv: "Rādītājs" }),
                      tr({ et: "Väärtus", en: "Value", ru: "Значение", lv: "Vērtība" }),
                      tr({ et: "Katsemeetod", en: "Test method", ru: "Метод испытания", lv: "Testēšanas metode" }),
                    ].map((h) => (
                      <th key={h} scope="col" className="border border-border p-3 text-left">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(
                    [
                      [tr({ et: "Soojuserijuhtivus λD", en: "Thermal conductivity λD", ru: "Теплопроводность λD", lv: "Siltumvadītspēja λD" }), `≤ ${product.lambda} W/(m·K)`, "EN 12667"],
                      [tr({ et: "Survepinge 10% deformatsioonil", en: "Compressive stress at 10% deformation", ru: "Напряжение сжатия при 10% деформации", lv: "Spiedes spriegums pie 10% deformācijas" }), `≥ ${product.compression} kPa`, "EN 826"],
                      [tr({ et: "Paindetugevus", en: "Bending strength", ru: "Прочность на изгиб", lv: "Lieces izturība" }), tech ? `≥ ${tech.bending} kPa` : "–", "EN 12089"],
                      [tr({ et: "Veeimavus (pikaajaline, täielik sukeldus)", en: "Water absorption (long-term immersion)", ru: "Водопоглощение (длительное погружение)", lv: "Ūdens uzsūkšana (ilgstoša iegremdēšana)" }), tech?.water ? `${tech.water} %` : "–", "EN 12087"],
                      [tr({ et: "Veeauru läbilaskvus µ", en: "Water vapour diffusion µ", ru: "Паропроницаемость µ", lv: "Tvaika caurlaidība µ" }), tech?.mu ?? "–", "EN 12086"],
                      [tr({ et: "Tuletundlikkuse klass", en: "Reaction to fire", ru: "Класс пожарной опасности", lv: "Reakcija uz uguni" }), tech?.fire ?? "–", "EN 13501-1"],
                      [tr({ et: "Plaadi mõõdud", en: "Board size", ru: "Размер плиты", lv: "Plātnes izmērs" }), `${product.dimensions} mm`, "EN 822"],
                      [tr({ et: "Paksused", en: "Thicknesses", ru: "Толщины", lv: "Biezumi" }), `${product.thicknesses.join(" / ")} mm`, "EN 823"],
                    ] as const
                  ).map(([label, value, std]) => (
                    <tr key={label}>
                      <th scope="row" className="border border-border bg-muted p-3 text-left font-normal text-muted-foreground">
                        {label}
                      </th>
                      <td className="border border-border p-3 font-bold">{value}</td>
                      <td className="whitespace-nowrap border border-border p-3 text-sm">{std}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <h2 className="mt-6 text-sm font-bold uppercase text-accent">
              {tr({ et: "Soojustakistus paksuse järgi", en: "Thermal resistance by thickness", ru: "Термосопротивление по толщине", lv: "Siltuma pretestība pēc biezuma" })}
            </h2>
            <dl className="mt-2 divide-y divide-border border-y border-border text-lg">
              {product.thicknesses.map((d) => [
                `${tr({ et: "Soojustakistus", en: "Thermal resistance", ru: "Термосопротивление", lv: "Siltuma pretestība" })} R_D · ${d} mm`,
                `${thermalResistance(d, product.lambda).toFixed(2)} (m²·K)/W`,
              ]).map(([label, value]) => (
                <div key={label} className="grid grid-cols-1 gap-1 py-4 xl:grid-cols-2">
                  <dt className="min-w-0 break-words text-muted-foreground">{label}</dt>
                  <dd className="min-w-0 break-words font-bold">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-sm text-muted-foreground">
              {tr({ et: "Allikas: tootja tehniline leht · kontrollitud", en: "Source: manufacturer data sheet · checked", ru: "Источник: технический лист производителя · проверено", lv: "Avots: ražotāja tehniskā lapa · pārbaudīts" })}{" "}
              {product.verifiedAt}.{" "}
              {tr({
                et: "Soojustakistus R_D = d/λD, ümardatud alla 0,05 täpsusega (arvutatud). Paksuste saadavus ja projekti sobivus kinnitatakse müügimeeskonnaga.",
                en: "Thermal resistance R_D = d/λD, rounded down to 0.05 (calculated). Thickness availability and suitability for your project are confirmed by our sales team.",
                ru: "Термосопротивление R_D = d/λD, округлено вниз до 0,05 (расчёт). Наличие толщин и пригодность для проекта подтверждает отдел продаж.",
                lv: "Siltuma pretestība R_D = d/λD, noapaļota uz leju līdz 0,05 (aprēķināta). Biezuma pieejamību un piemērotību jūsu projektam apstiprina mūsu pārdošanas komanda.",
              })}
            </p>
            {product.packages.length > 0 && (
              <>
                <h2 className="mt-8 font-display text-2xl">
                  {tr({ et: "Pakendi andmed", en: "Packaging", ru: "Упаковка", lv: "Iepakojums" })}
                </h2>
                <div
                  className="mt-4 max-w-full overflow-x-auto border border-border"
                  tabIndex={0}
                  role="region"
                  aria-label={tr({ et: "Pakendi andmed paksuse järgi", en: "Packaging by thickness", ru: "Упаковка по толщине", lv: "Iepakojums pēc biezuma" })}
                >
                  <table className="w-full border-collapse text-base">
                    <caption className="bg-muted p-3 text-left font-semibold">
                      {product.name} · {tr({ et: "pakend paksuse järgi", en: "packs by thickness", ru: "упаковка по толщине", lv: "iepakojums pēc biezuma" })}
                    </caption>
                    <thead className="bg-accent text-accent-foreground">
                      <tr>
                        {[
                          tr({ et: "Paksus", en: "Thickness", ru: "Толщина", lv: "Biezums" }),
                          tr({ et: "Plaate pakis", en: "Boards per pack", ru: "Плит в пачке", lv: "Plātnes iepakojumā" }),
                          tr({ et: "m² pakis", en: "m² per pack", ru: "м² в пачке", lv: "m² iepakojumā" }),
                          tr({ et: "m³ pakis", en: "m³ per pack", ru: "м³ в пачке", lv: "m³ iepakojumā" }),
                        ].map((label) => (
                          <th key={label} scope="col" className="border border-border p-3 text-left">
                            {label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {product.packages.map((pack) => (
                        <tr key={pack.thicknessMm}>
                          <th scope="row" className="whitespace-nowrap border border-border bg-muted p-3 text-left">
                            {pack.thicknessMm} mm
                          </th>
                          <td className="border border-border p-3">{pack.boards ?? "–"}</td>
                          <td className="border border-border p-3">{pack.areaM2.toLocaleString("et-EE")}</td>
                          <td className="border border-border p-3">{pack.declaredVolumeM3.toLocaleString("et-EE")}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
            <div className="mt-6 flex flex-col gap-3">
              <Button onClick={() => setQuote(true)} className="h-14 whitespace-normal text-lg font-bold uppercase">
                {tr({ et: "Küsi pakkumist", en: "Request a quote", ru: "Запросить предложение", lv: "Pieprasīt piedāvājumu" })}
              </Button>
            </div>
          </div>
        </div>
      </section>
      {(solutions.length > 0 || similar.length > 0) && (
        <section className="border-t-2 border-border">
          <div className="container-editorial grid gap-10 py-12 md:grid-cols-2">
            {solutions.length > 0 && (
              <div className="min-w-0">
                <h2 className="font-display text-3xl uppercase">
                  {tr({ et: "Kus kasutada", en: "Where to use", ru: "Где применять", lv: "Kur izmantot" })}
                </h2>
                <ul className="mt-6 flex flex-wrap gap-3">
                  {solutions.map((s) => (
                    <li key={s.slug}>
                      <Link
                        to="/lahendused/$slug"
                        params={{ slug: s.slug }}
                        className="inline-flex min-h-11 items-center gap-2 rounded-sm border-2 border-border px-4 py-2 font-bold hover:border-accent hover:text-accent"
                      >
                        {tr(s.title)}
                        <ArrowUpRight size={16} aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {similar.length > 0 && (
              <div className="min-w-0">
                <h2 className="font-display text-3xl uppercase">
                  {tr({ et: "Sarnased tooted", en: "Similar products", ru: "Похожие продукты", lv: "Līdzīgi produkti" })}
                </h2>
                <ul className="mt-6 grid gap-3">
                  {similar.map((v) => (
                    <li key={v.slug}>
                      <Link to="/products/$slug" params={{ slug: v.slug }} className="block rounded-sm border-2 border-border p-4 hover:border-accent">
                        <span className="flex flex-wrap items-baseline justify-between gap-2">
                          <b className="text-lg">{v.product.name}</b>
                          <span className="text-sm text-muted-foreground">
                            λD ≤ {v.product.lambda} · ≥ {v.product.compression} kPa
                          </span>
                        </span>
                        <span className="mt-1 block text-base text-muted-foreground">{tr(v)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}
      <section className="border-t-2 border-border">
        <div className="container-editorial py-12">
          <h2 className="font-display text-3xl uppercase">
            {tr({ et: "Dokumendid ja juhendid", en: "Documents and guides", ru: "Документы и инструкции", lv: "Dokumenti un instrukcijas" })}
          </h2>
          <div className="mt-6 flex flex-wrap gap-3">
            {product.technicalPdf && (
              <Button asChild variant="outline" className="min-h-12 whitespace-normal">
                <a href={product.technicalPdf} target="_blank" rel="noreferrer">
                  <Download /> {tr({ et: "Tehniline leht · PDF", en: "Data sheet · PDF", ru: "Технический лист · PDF", lv: "Tehniskā lapa · PDF" })}
                </a>
              </Button>
            )}
            {dop && (
              <Button asChild variant="outline" className="min-h-12 whitespace-normal">
                <Link to="/sertifikaadid/$slug" params={{ slug: product.slug }}>
                  <Download /> {tr({ et: "Toimivusdeklaratsioon (DoP)", en: "Declaration of performance (DoP)", ru: "Декларация характеристик (DoP)", lv: "Ekspluatācijas īpašību deklarācija (DoP)" })}
                </Link>
              </Button>
            )}
            <Button asChild variant="outline" className="min-h-12">
              <Link to="/sertifikaadid">
                {tr({ et: "Sertifikaadid", en: "Certificates", ru: "Сертификаты", lv: "Sertifikāti" })}
              </Link>
            </Button>
            <Button asChild variant="outline" className="min-h-12">
              <Link to="/kasulikku" hash="juhendmaterjalid">
                {tr({ et: "Paigaldusjuhendid", en: "Installation guides", ru: "Инструкции по монтажу", lv: "Montāžas instrukcijas" })}
              </Link>
            </Button>
          </div>
        </div>
      </section>
      {quote && (
        <ProductQuoteForm
          productSlug={product.slug}
          productName={product.name}
          summary={summary}
          onClose={() => setQuote(false)}
        />
      )}
      <EpsDataLink />
    </SiteLayout>
  );
}