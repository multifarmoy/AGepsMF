import { langPath, seoMeta, SITE } from "@/lib/lang-path";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { useT, useTr } from "@/lib/i18n";
import { products } from "@/content/content";
import { HeroSlideshow, loadHero } from "@/components/HeroSlideshow";
import { WarmotechLogo } from "@/components/WarmotechLogo";
import estplastLogo from "@/assets/estplast-logo-fullwidth.png.asset.json";
import { finnfoamXps } from "@/content/finnfoam-xps";
import { finnfoamPir } from "@/content/finnfoam-pir";
import { FINNFOAM_XPS_IMAGES, FINNFOAM_PIR_IMAGES } from "@/content/finnfoam-product-images";
import { warmotechProducts } from "@/content/warmotech-products";
import finnfoamLogo from "@/assets/finnfoam-logo.png.asset.json";

const HOME_CONTENT_UPDATED = "2026-11-27";

export const Route = createFileRoute("/")({
  head: ({ match }) => {
    const lang = match.context.lang;
    return {
      meta: [
        ...seoMeta(match.context.lang, { et: ["Estplast — EPS-soojustus & Warmotech termoprofiilid", "Eesti EPS-soojustusplaatide tootja Maardus. Lahendused karkassile, fassaadile, katusele, põrandale ja vundamendile."], en: ["Estplast — EPS insulation & Warmotech window profiles", "Estonian maker of EPS insulation boards in Maardu. Solutions for timber frames, facades, roofs, floors and foundations."], ru: ["Estplast — утеплитель EPS и термопрофили Warmotech", "Эстонский производитель теплоизоляционных плит EPS в Маарду. Решения для каркаса, фасада, кровли, пола и фундамента."], lv: ["Estplast — EPS siltumizolācija un Warmotech logu profili", "Igaunijas EPS siltumizolācijas plākšņu ražotājs Mārdu. Risinājumi karkasam, fasādei, jumtam, grīdai un pamatiem."] }),
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { property: "og:image", content: "https://estplastdemo.lovable.app/og-estplast-ladu.jpg" },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        { name: "twitter:image", content: "https://estplastdemo.lovable.app/og-estplast-ladu.jpg" },
        { property: "og:updated_time", content: HOME_CONTENT_UPDATED },
      ],
      scripts: [
        { type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@type": "Organization", name: "Estplast Tootmine OÜ", legalName: "Estplast Tootmine OÜ", url: "https://estplastdemo.lovable.app/", logo: "https://estplastdemo.lovable.app/apple-touch-icon.png", image: "https://estplastdemo.lovable.app/og-estplast-ladu.jpg", vatID: "EE100795914", identifier: { "@type": "PropertyValue", propertyID: "Äriregistri kood", value: "10907114" }, address: { "@type": "PostalAddress", streetAddress: "Tiigi tn 1", addressLocality: "Maardu", postalCode: "74117", addressCountry: "EE" }, parentOrganization: { "@type": "Organization", name: "Finnfoam Oy", url: "https://finnfoam.fi/", address: { "@type": "PostalAddress", addressLocality: "Salo", addressCountry: "FI" } } }) },
        { type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@type": "WebPage", name: "Estplast", url: `${SITE}${langPath(lang, "/")}`, inLanguage: lang, dateModified: HOME_CONTENT_UPDATED, about: { "@type": "Organization", name: "Estplast Tootmine OÜ" } }) },
      ],
    };
  },
  loader: ({ context }) => loadHero(context.queryClient),
  component: HomePage,
});

const hotImgs = [
  "https://estplast.ee/wp-content/uploads/2021/04/ff.jpg",
  "https://estplast.ee/wp-content/uploads/2021/02/EPS-60-Silver.jpg",
  "https://estplast.ee/wp-content/uploads/2021/02/EPS-200-Perimeeter-Pluss.jpg",
];

const brandLinks = [
  {
    to: "/products" as const,
    logo: <img src={estplastLogo.url} alt="ESTplast" className="max-h-12 w-full object-contain" />,
  },
  {
    to: "/warmotech" as const,
    logo: <WarmotechLogo className="h-auto w-full text-band-foreground" />,
  },
  {
    to: "/tooted/finnfoam" as const,
    logo: <img src={finnfoamLogo.url} alt="Finnfoam" className="max-h-12 w-full object-contain" />,
  },
];

const PRODUCT_ROWS = [
  { key: "white", label: { et: "Valge EPS", en: "White EPS", ru: "Белый EPS", lv: "Baltais EPS" }, slugs: ["eps-60", "eps-60-fassaad", "eps-80", "eps-100"] },
  { key: "silver", label: { et: "Silver EPS", en: "Silver EPS", ru: "Silver EPS", lv: "Silver EPS" }, slugs: ["eps-60-silver", "eps-60-silver-fassaad", "eps-100-silver"] },
  { key: "perimeter", label: { et: "Perimeeter", en: "Perimeter", ru: "Perimeeter", lv: "Perimeeter" }, slugs: ["eps-120-perimeeter-pluss", "eps-120-perimeeter-w", "eps-150-perimeeter-pluss", "eps-200-perimeeter-pluss", "eps-200-perimeeter-w", "eps-250-perimeeter-pluss"] },
] as const;

type RowCard = { key: string; name: string; img: string; link: "xps" | "pir" | "wt"; id: string };
const xpsCard = (slug: string): RowCard | null => { const p = finnfoamXps.find((x) => x.slug === slug); return p && FINNFOAM_XPS_IMAGES[slug] ? { key: `xps-${slug}`, name: p.name, img: FINNFOAM_XPS_IMAGES[slug], link: "xps", id: slug } : null; };
const pirCard = (id: string): RowCard | null => { const p = finnfoamPir.find((x) => x.id === id); return p && FINNFOAM_PIR_IMAGES[id] ? { key: `pir-${id}`, name: p.name, img: FINNFOAM_PIR_IMAGES[id], link: "pir", id } : null; };
const wtCard = (slug: string): RowCard | null => { const p = warmotechProducts.find((x) => x.slug === slug); const img = p?.photos?.[0]?.src; return p && img ? { key: `wt-${slug}`, name: p.name, img, link: "wt", id: slug } : null; };
/** Row 4: L-block and sauna board first, then XPS and PIR alternating, Warmotech last. */
const FINNFOAM_ROW: RowCard[] = [
  xpsCard("l-plokk-lbs-plaatvundamendile"), pirCard("ff-pir-sauna"),
  xpsCard("sirge-servaga"), pirCard("ff-pir-alk"), xpsCard("poolsulundiga"), pirCard("ff-pir-gyl"),
  xpsCard("sulundiga-fk"), pirCard("ff-pir-fr"), xpsCard("keldrisein"), pirCard("ff-pir-bi"),
  xpsCard("soonestatud-plaat-ura"), pirCard("ff-pir-pl"), xpsCard("seina-ja-laeplaadid"), xpsCard("vundamendivormid"),
  wtCard("pro"), wtCard("m-frame"),
].filter((c): c is RowCard => c !== null);

const FEATURED_SLUGS = ["eps-60-fassaad", "eps-120-perimeeter-pluss", "eps-200-perimeeter-pluss"] as const;

function HomePage() {
  const hero = Route.useLoaderData();
  const { t } = useT();
  const tr = useTr();
  const featured = FEATURED_SLUGS.map((slug) => products.find((p) => p.slug === slug)!).filter(Boolean);

  return (
    <SiteLayout>
      <div className="landing">
      {/* HERO */}
      <section className="relative overflow-hidden border-b-2 border-border">
        <div className="absolute inset-0 dashed-bg opacity-75" />
        <div className="hero-pad container-editorial relative grid gap-12 pt-16 pb-10 md:grid-cols-12 md:pt-24 md:pb-10 desktop:gap-6 desktop:pt-12 desktop:pb-5">
          <div className="hero-copy min-w-0 md:col-span-7">
            <div className="fade-up inline-flex max-w-full items-center gap-3 rounded-sm border-2 border-accent bg-background px-4 py-2 text-sm font-bold uppercase leading-snug tracking-[0.14em] text-accent md:text-base">
              {t.hero.badge}
            </div>
            <h1 className="hero-title fade-up-delay-1 mt-7 font-display uppercase leading-[0.95] desktop:mt-4">
              {t.hero.titleLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
              <span className="hero-verbs mt-4 block">
                {t.hero.verbLines.join(" · ")}
              </span>
            </h1>
            <p className="fade-up-delay-2 mt-8 max-w-xl text-xl leading-relaxed text-foreground md:text-xl md:text-foreground/85 desktop:mt-4 desktop:text-base">
              {t.hero.lede}
            </p>
            <div className="fade-up-delay-3 mt-10 flex flex-wrap gap-3 desktop:mt-5">
              <Link
                to="/products"
                className="inline-flex items-center rounded-sm bg-accent px-7 py-4 text-base font-bold uppercase tracking-wide text-accent-foreground transition-opacity hover:opacity-90"
              >
                {t.hero.ctaPrimary} →
              </Link>
              <Link
                to="/sellers"
                className="inline-flex items-center rounded-sm border-2 border-foreground px-7 py-4 text-base font-bold uppercase tracking-wide hover:bg-foreground hover:text-background"
              >
                {t.hero.ctaSecondary}
              </Link>
            </div>
          </div>
          <div className="fade-up-delay-2 min-w-0 md:col-span-5">
            <HeroSlideshow initial={hero} aspect="aspect-[4/5] desktop:aspect-[16/10]" alt="Estplast tooted ja lahendused" />
          </div>
        </div>
        {/* BRAND STRIP — Estplast EPS, Warmotech, Finnfoam XPS */}
        <div className="container-editorial relative grid gap-4 pb-8 lg:grid-cols-3 desktop:pb-4">
          {t.brandStrip.map((b, i) => (
            <Link
              key={b.name}
              to={brandLinks[i].to}
              className="group flex min-w-0 flex-col items-start gap-3 rounded-sm border-2 border-border bg-background p-3 transition-colors hover:border-accent sm:flex-row sm:items-center sm:gap-4"
            >
              <span className="flex h-16 w-28 shrink-0 items-center justify-center rounded-sm bg-band p-2">
                {brandLinks[i].logo}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-xl uppercase leading-tight">{b.name}</span>
                <span className="block text-xs font-bold uppercase tracking-widest text-muted-foreground">{b.desc}</span>
              </span>
              <span aria-hidden className="text-xl transition-transform group-hover:translate-x-1">→</span>
            </Link>
          ))}
        </div>
        <p className="container-editorial relative pb-6 text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground desktop:pb-4">
          {t.brandNote}
        </p>
      </section>

      {/* MARQUEE */}
      <div className="overflow-hidden border-b-2 border-border bg-band text-band-foreground">
        <div className="marquee-track flex w-max gap-12 py-3 text-base font-bold uppercase tracking-[0.2em] md:text-sm">
          {[...t.marquee, ...t.marquee, ...t.marquee, ...t.marquee].map((m, i) => (
            <span key={i} className="flex items-center gap-12">
              <span>{m}</span>
              <span aria-hidden>◆</span>
            </span>
          ))}
        </div>
      </div>

      {/* PRODUCT ROWS */}
      <section className="border-b border-border">
        <div className="container-editorial space-y-6 py-10 md:py-12">
          {PRODUCT_ROWS.map((row) => (
            <div key={row.key} className="min-w-0">
              <div className="mb-2 flex items-baseline justify-between gap-4">
                <h3 className="font-display text-base uppercase tracking-wide">{tr(row.label)}</h3>
                <Link to="/products" className="shrink-0 text-xs font-bold uppercase tracking-wide text-accent hover:underline">
                  {tr({ et: "Kõik tooted", en: "All products", ru: "Все продукты", lv: "Visi produkti" })} →
                </Link>
              </div>
              <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2">
                {row.slugs.map((slug) => {
                  const p = products.find((x) => x.slug === slug);
                  if (!p) return null;
                  return (
                    <Link key={slug} to="/products/$slug" params={{ slug }} className="group w-36 shrink-0 snap-start sm:w-44">
                      <div className="aspect-[4/3] overflow-hidden rounded-sm bg-muted ring-1 ring-border">
                        <img src={p.img} alt={p.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                      </div>
                      <div className="mt-2 text-sm font-bold uppercase leading-tight group-hover:text-accent">{p.name}</div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
          <div className="min-w-0">
            <div className="mb-2 flex items-baseline justify-between gap-4">
              <h3 className="font-display text-base uppercase tracking-wide">Finnfoam XPS · PIR · Warmotech</h3>
              <Link to="/tooted/finnfoam" className="shrink-0 text-xs font-bold uppercase tracking-wide text-accent hover:underline">
                Finnfoam →
              </Link>
            </div>
            <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2">
              {FINNFOAM_ROW.map((c) => {
                const inner = (
                  <>
                    <div className="aspect-[4/3] overflow-hidden rounded-sm bg-muted ring-1 ring-border">
                      <img src={c.img} alt={c.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    </div>
                    <div className="mt-2 text-sm font-bold uppercase leading-tight group-hover:text-accent">{c.name}</div>
                  </>
                );
                const cls = "group w-36 shrink-0 snap-start sm:w-44";
                if (c.link === "xps") return <Link key={c.key} to="/tooted/finnfoam/$slug" params={{ slug: c.id }} className={cls}>{inner}</Link>;
                if (c.link === "pir") return <Link key={c.key} to="/tooted/finnfoam/pir/$id" params={{ id: c.id }} className={cls}>{inner}</Link>;
                return <Link key={c.key} to="/warmotech/$slug" params={{ slug: c.id }} className={cls}>{inner}</Link>;
              })}
            </div>
          </div>
        </div>
      </section>

      {/* HOT PRODUCTS BANNER */}
      <section className="relative border-b-2 border-border">
        <div className="absolute inset-0 dashed-bg-strong opacity-80" />
        <div className="container-editorial relative py-20 md:py-24">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="min-w-0">
              <div className="flex max-w-full items-start gap-2 text-sm font-bold uppercase leading-snug tracking-[0.2em] text-accent md:text-xs">
                <span className="mt-[0.35em] h-1.5 w-8 shrink-0 bg-accent" />
                {t.hot.eyebrow}
              </div>
              <h2 className="mt-4 font-display text-[clamp(1.5rem,8.5vw,2.25rem)] uppercase md:text-6xl">{t.hot.title}</h2>
              <p className="mt-4 max-w-xl text-lg text-foreground md:text-foreground/85">{t.hot.lede}</p>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center rounded-sm border-2 border-accent bg-accent px-5 py-3 text-base font-bold uppercase tracking-wide text-accent-foreground hover:opacity-90 md:text-sm"
            >
              {t.hot.cta} →
            </Link>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {t.hot.items.map((it, i) => (
              <article
                key={it.title}
                className="group relative flex flex-col overflow-hidden rounded-sm border-2 border-border bg-card transition-transform hover:-translate-y-1 hover:border-accent"
                style={{ animation: `fade-up 0.7s ease-out ${i * 0.1}s both` }}
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                  <img
                    src={hotImgs[i]}
                    alt={it.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-sm bg-accent px-2 py-1 text-sm font-black uppercase tracking-widest text-accent-foreground md:text-xs">
                    {it.tag}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="text-sm font-bold uppercase tracking-widest text-muted-foreground md:text-xs">
                    {it.badge}
                  </div>
                  <h3 className="mt-2 font-display text-2xl uppercase break-words md:text-xl lg:text-2xl xl:text-3xl">{it.title}</h3>
                  <p className="mt-3 flex-1 text-lg text-foreground md:text-base md:text-foreground/80">{it.body}</p>
                  <Link
                    to="/products"
                    className="mt-5 inline-flex items-center text-base font-bold uppercase tracking-wide text-accent underline decoration-2 underline-offset-4 md:text-sm"
                  >
                    {t.hot.cta} →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* VALUES */}
      <section className="border-b border-border">
        <div className="container-editorial py-16 md:py-20">
          <h2 className="max-w-2xl font-display text-4xl uppercase md:text-5xl">{t.values.title}</h2>
          <div className="mt-12 grid grid-cols-2 gap-8 md:grid-cols-4">
            {t.values.items.map((item) => (
              <div key={item.v} className="border-t-2 border-accent pt-6">
                <div className="font-display text-5xl uppercase md:text-6xl">{item.k}</div>
                <div className="mt-2 break-words text-lg text-muted-foreground md:text-base">{item.v}</div>
              </div>
            ))}
          </div>
          <figure className="mt-12 max-w-3xl border-l-4 border-accent pl-6">
            <blockquote className="text-xl leading-relaxed text-foreground md:text-2xl">
              {tr({
                et: "Arendame, toodame ja testime soojustuslahendusi Eesti kliima jaoks.",
                en: "We develop, manufacture and test insulation solutions for the Estonian climate.",
                ru: "Мы разрабатываем, производим и испытываем теплоизоляционные решения для климата Эстонии.",
                lv: "Izstrādājam, ražojam un testējam siltumizolācijas risinājumus Igaunijas klimatam.",
              })}
            </blockquote>
            <figcaption className="mt-3 text-sm font-bold uppercase tracking-widest text-muted-foreground">
              <cite className="not-italic">Estplast Tootmine OÜ</cite>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="border-b border-border">
        <div className="container-editorial py-20 md:py-28">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="min-w-0 md:col-span-5">
              <div className="text-sm font-bold uppercase tracking-[0.2em] text-accent md:text-xs">
                {t.sectionFeatured.eyebrow}
              </div>
              <h2 className="mt-4 break-words font-display text-[clamp(1.75rem,4.2vw,3.75rem)] uppercase">
                {t.sectionFeatured.title}
              </h2>
              <p className="mt-6 max-w-md text-lg text-foreground md:text-foreground/80">{t.sectionFeatured.lede}</p>
              <Link
                to="/products"
                className="mt-8 inline-flex text-base font-bold uppercase tracking-wide text-accent underline decoration-2 underline-offset-4"
              >
                {t.productsPage.productsTitle} →
              </Link>
            </div>
            <div className="min-w-0 md:col-span-7">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                {featured.map((p, i) => (
                  <div key={p.slug} className="flex min-w-0 flex-col" style={{ animation: `fade-up 0.7s ease-out ${i * 0.06}s both` }}>
                    <Link to="/products/$slug" params={{ slug: p.slug }} className="group block">
                      <div className="aspect-square overflow-hidden rounded-sm bg-muted ring-1 ring-border">
                        <img
                          src={p.img}
                          alt={p.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="mt-3 break-words font-display text-lg uppercase group-hover:text-accent md:text-base">{p.name}</div>
                    </Link>
                    <Link
                      to="/products/$slug"
                      params={{ slug: p.slug }}
                      search={{ paring: 1 }}
                      className="mt-3 inline-flex min-h-11 items-center justify-center rounded-sm bg-primary px-3 text-center text-sm font-bold uppercase tracking-wide text-primary-foreground hover:bg-primary/90"
                    >
                      {tr({ et: "Küsi pakkumist", en: "Request a quote", ru: "Запросить предложение", lv: "Pieprasīt piedāvājumu" })}
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BRANDS */}
      <section className="border-b border-border">
        <div className="container-editorial py-20 md:py-28">
          <div className="text-sm font-bold uppercase tracking-[0.2em] text-accent md:text-xs">
            {t.brands.eyebrow}
          </div>
          <h2 className="mt-4 max-w-2xl break-words font-display text-4xl uppercase sm:text-5xl xl:text-6xl">{t.brands.title}</h2>
          <p className="mt-4 max-w-xl text-lg text-foreground md:text-foreground/80">{t.brands.lede}</p>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {t.brands.items.map((b) => (
              <div key={b.name} className="min-w-0 rounded-sm border-2 border-border p-5 transition-colors hover:border-accent min-[380px]:p-8">
                <div className="font-display text-[clamp(1.5rem,8vw,1.875rem)] uppercase sm:text-3xl">{b.name}</div>
                <div className="mt-1 text-sm font-bold uppercase tracking-widest text-accent">{b.tag}</div>
                <p className="mt-4 text-lg text-foreground md:text-base md:text-foreground/80">{b.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <span className="font-bold uppercase tracking-widest text-foreground/70">
              {tr({ et: "Avalikud allikad", en: "Public sources", ru: "Открытые источники", lv: "Publiskie avoti" })}
            </span>
            <a href="https://www.warmotech.com/" target="_blank" rel="noopener noreferrer" className="font-semibold text-accent underline decoration-2 underline-offset-4">
              warmotech.com ↗
            </a>
            <a href="https://finnfoam.fi/konserni/" target="_blank" rel="noopener noreferrer" className="font-semibold text-accent underline decoration-2 underline-offset-4">
              Finnfoam Group ↗
            </a>
            <a href="https://ariregister.rik.ee/est/company/10907114" target="_blank" rel="noopener noreferrer" className="font-semibold text-accent underline decoration-2 underline-offset-4">
              e-Äriregister ↗
            </a>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            {tr({ et: "Sisu uuendatud", en: "Content updated", ru: "Содержимое обновлено", lv: "Saturs atjaunināts" })}: <time dateTime={HOME_CONTENT_UPDATED}>27.11.2026</time>
          </p>
        </div>
      </section>

      {/* CTA — clear-sky band */}
      <section className="relative overflow-hidden border-t-4 border-sky-deep bg-sky text-sky-foreground">
        <div className="dashed-bg-sky pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="container-editorial relative py-24 md:py-32">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <h2 className="font-display text-5xl uppercase break-words lg:col-span-7 lg:text-7xl">{t.cta.title}</h2>
            <div className="lg:col-span-5">
              <p className="text-lg text-sky-foreground">{t.cta.body}</p>
              <Link
                to="/sellers"
                className="mt-6 inline-flex items-center rounded-sm bg-sky-foreground px-7 py-4 text-base font-bold uppercase tracking-wide text-sky hover:opacity-90"
              >
                {t.cta.button} →
              </Link>
            </div>
          </div>
        </div>
      </section>
      </div>
    </SiteLayout>
  );
}
