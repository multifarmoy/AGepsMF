import { seoMeta } from "@/lib/lang-path";
import { EpsDataLink } from "@/components/EpsDataLink";
import { BRAND_SHARE_META } from "@/lib/share-image";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { useT, useTr } from "@/lib/i18n";
import { products as staticProducts } from "@/content/content";
import { PageHero, heroButton } from "@/components/PageHero";
import { EPS_THICKNESSES } from "@/content/product-specs";
import { productsQueryOptions, toEpsView } from "@/lib/products.pb";

export const Route = createFileRoute("/products")({
  head: ({ match }) => ({
    meta: [
      ...seoMeta(match.context.lang, { et: ["Tooted — Estplast EPS-soojustus", "EPS 60, EPS 80, EPS 100, Silver-seeria ja Perimeeter-vundamendiplaadid."], en: ["Products — Estplast EPS insulation", "EPS 60, EPS 80, EPS 100, the Silver series and Perimeeter foundation boards."], ru: ["Продукция — утеплитель EPS Estplast", "EPS 60, EPS 80, EPS 100, серия Silver и фундаментные плиты Perimeeter."], lv: ["Produkti — Estplast EPS siltumizolācija", "EPS 60, EPS 80, EPS 100, Silver sērija un Perimeeter pamatu plāksnes."] }),
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }, ...BRAND_SHARE_META,
    ],
  }),
  component: ProductsPage,
});

// Category icons — from Iconify (open-source favicon-style icons)
const categoryIcons: Record<string, string> = {
  karkass: "https://api.iconify.design/mdi/home-modern.svg?color=%23ffffff",
  fassaad: "https://api.iconify.design/mdi/wall.svg?color=%23ffffff",
  katus: "https://api.iconify.design/mdi/home-roof.svg?color=%23ffffff",
  porand: "https://api.iconify.design/mdi/floor-plan.svg?color=%23ffffff",
  vundament: "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23ffffff"><path fill="#ffffff" d="M5 2h5v14h9v6H5z"/></svg>'),
  finnfoam: "https://api.iconify.design/mdi/layers-outline.svg?color=%23ffffff",
  warmotech: "https://api.iconify.design/mdi/window-closed-variant.svg?color=%23ffffff",
  tehnovorgud: "https://api.iconify.design/mdi/pipe.svg?color=%23ffffff",
};

// Categories that open their own page instead of filtering the EPS grid below.
const CATEGORY_LINKS = {
  finnfoam: "/tooted/finnfoam",
  warmotech: "/warmotech",
} as const;

const CATEGORY_SOLUTIONS: Record<string, string> = {
  karkass: "karkasskonstruktsioonid", fassaad: "fassaadid", katus: "katused", porand: "porandad", vundament: "plaatvundament", tehnovorgud: "tehnovorgud",
};

/** Tehnovõrgud has no own product filter; its card opens the solution page, placed right after Vundamendid. */
function withTehnovorgud<C extends { id: string; name: string; desc: string }>(cats: readonly C[], tr: (v: { et: string; en: string; ru: string; lv: string }) => string) {
  const card = { id: "tehnovorgud", name: tr({ et: "Tehnovõrgud", en: "Utility networks", ru: "Инженерные сети", lv: "Inženiertīkli" }), desc: tr({ et: "Torustike ja kaablite soojustus pinnases — EPS 80, EPS 100 ja Perimeeter Pluss.", en: "Insulating pipes and cables in the ground — EPS 80, EPS 100 and Perimeeter Pluss.", ru: "Утепление трубопроводов и кабелей в грунте — EPS 80, EPS 100 и Perimeeter Pluss.", lv: "Cauruļvadu un kabeļu siltināšana gruntī — EPS 80, EPS 100 un Perimeeter Pluss." }) } as unknown as C;
  const out = [...cats]; const at = out.findIndex((c) => c.id === "vundament");
  out.splice(at < 0 ? out.length : at + 1, 0, card); return out;
}

function linkedCategoryTarget(id: string) {
  return id in CATEGORY_LINKS ? CATEGORY_LINKS[id as keyof typeof CATEGORY_LINKS] : null;
}

function ProductsPage() {
  const { t } = useT();
  const tr = useTr();
  const { data: managed } = useQuery(productsQueryOptions);
  const epsProducts = managed
    ? managed.filter((p) => p.brand === "eps").map(toEpsView)
    : staticProducts.map((p) => ({ ...p, thicknesses: EPS_THICKNESSES }));
  const allThicknesses = [...new Set(epsProducts.flatMap((p) => p.thicknesses))].sort((a, b) => a - b);

  const [active, setActive] = useState<string>("all");
  const [thick, setThick] = useState<number[]>([]);
  const byCategory = active === "all" ? epsProducts : epsProducts.filter((p) => p.category === active);
  const filtered = thick.length === 0 ? byCategory : byCategory.filter((p) => p.thicknesses.some((mm) => thick.includes(mm)));
  const toggleThick = (mm: number) => setThick((prev) => (prev.includes(mm) ? prev.filter((x) => x !== mm) : [...prev, mm]));

  return (
    <SiteLayout>
      {/* ALL PRODUCTS — compact catalog with frozen filters and desktop category navigation. */}
      <section id="all-products">
        <div className="sticky top-[140px] z-30 border-b-2 border-border bg-background/95 backdrop-blur sm:top-[173px] xl:top-[109px]">
          <div className="container-editorial py-3">
            <div className="flex items-center gap-4">
              <h2 className="shrink-0 font-display text-2xl uppercase">{t.productsPage.productsTitle}</h2>
              <div className="flex min-w-0 flex-1 gap-1 overflow-x-auto text-[11px] font-bold uppercase tracking-wide">
                <FilterPill active={active === "all"} onClick={() => setActive("all")}>{tr({ et: "Kõik", en: "All", ru: "Все", lv: "Visi" })}</FilterPill>
                {t.productsPage.categories.map((c) => {
                  const linkTo = linkedCategoryTarget(c.id);
                  return linkTo ? (
                    <Link
                      key={c.id}
                      to={linkTo}
                      className="shrink-0 rounded-full border-2 border-border px-2.5 py-1 text-muted-foreground transition-colors hover:border-accent hover:text-foreground"
                    >
                      {c.name}
                    </Link>
                  ) : (
                    <FilterPill key={c.id} active={active === c.id} onClick={() => setActive(c.id)}>
                      {c.name}
                    </FilterPill>
                  );
                })}
              </div>
            </div>

            <div className="mt-2 flex items-center gap-x-4 gap-y-1 overflow-x-auto border-t border-border pt-2">
              <span className="shrink-0 text-xs font-bold uppercase tracking-wider">{tr({ et: "Paksus", en: "Thickness", ru: "Толщина", lv: "Biezums" })}</span>
              {allThicknesses.map((mm) => (
                <label key={mm} className="flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap text-sm font-semibold">
                  <input type="checkbox" className="h-4 w-4 accent-[var(--accent)]" checked={thick.includes(mm)} onChange={() => toggleThick(mm)} />
                  {mm} mm
                </label>
              ))}
              <span className="ml-auto shrink-0 whitespace-nowrap pl-2 text-xs text-body-soft" aria-live="polite">{filtered.length} {tr({ et: "toodet", en: "products", ru: "товаров", lv: "produkti" })}</span>
              {thick.length > 0 && (
                <button onClick={() => setThick([])} className="shrink-0 whitespace-nowrap text-xs font-bold uppercase text-accent underline">{tr({ et: "Kõik paksused", en: "All thicknesses", ru: "Все толщины", lv: "Visi biezumi" })}</button>
              )}
            </div>
          </div>
        </div>

        <div className="container-editorial pb-12 pt-5">
          <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_14rem] lg:gap-6 xl:grid-cols-[minmax(0,1fr)_16rem]">
            <div className="min-w-0">
              {filtered.length === 0 && <p className="text-base">{tr({ et: "Valitud paksusega tooteid selles kategoorias ei ole.", en: "No products in this category with the selected thickness.", ru: "В этой категории нет товаров выбранной толщины.", lv: "Šajā kategorijā nav produktu ar izvēlēto biezumu." })}</p>}

              <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 md:grid-cols-4 2xl:grid-cols-5">
                {filtered.map((p, i) => (
                  <article
                    key={p.slug}
                    className="group cursor-pointer"
                    style={{ animation: `fade-up 0.4s ease-out ${i * 0.025}s both` }}
                  >
                    <Link to="/products/$slug" params={{ slug: p.slug }} className="block" aria-label={p.name}>
                      <div className="aspect-[4/3] overflow-hidden rounded-sm bg-muted ring-1 ring-border transition-shadow group-hover:ring-2 group-hover:ring-accent">
                        <img
                          src={p.img}
                          alt={p.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="mt-2 font-display text-sm uppercase leading-tight">{p.name}</div>
                      <div className="mt-0.5 text-xs leading-snug text-body-soft">{t.productUse[p.slug] ?? p.use}</div>
                    </Link>
                  </article>
                ))}
              </div>
            </div>

            <aside className="mt-8 hidden lg:mt-0 lg:block lg:self-start" aria-label={tr({ et: "Tootekategooriad", en: "Product categories", ru: "Категории товаров", lv: "Produktu kategorijas" })}>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-body-soft">{tr({ et: "Kategooriad", en: "Categories", ru: "Категории", lv: "Kategorijas" })}</h3>
              <div className="space-y-2">
                {withTehnovorgud(t.productsPage.categories, tr).map((c) => {
                  const isActive = active === c.id;
                  const linkTo = linkedCategoryTarget(c.id);
                  const cardClass = `block rounded-sm border-2 bg-card p-3 text-left transition-colors ${isActive ? "border-accent" : "border-border hover:border-accent"}`;
                  const content = <>
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-accent">
                        <img src={categoryIcons[c.id]} alt="" width={18} height={18} className="h-[18px] w-[18px]" />
                      </span>
                      <span className="min-w-0 break-words font-display text-sm uppercase leading-tight">{c.name}</span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs leading-snug text-body-soft">{c.desc}</p>
                  </>;

                  if (linkTo) return <Link key={c.id} to={linkTo} className={cardClass}>{content}<span className="mt-2 block text-sm font-bold uppercase tracking-wider text-accent">{tr({ et: "Vaata →", en: "View →", ru: "Смотреть →", lv: "Skatīt →" })}</span></Link>;
                  if (c.id === "tehnovorgud") return <Link key={c.id} to="/lahendused/$slug" params={{ slug: "tehnovorgud" }} className={cardClass}>{content}<span className="mt-2 block text-sm font-bold uppercase tracking-wider text-accent">{tr({ et: "Lahendus →", en: "Solution →", ru: "Решение →", lv: "Risinājums →" })}</span></Link>;

                  return (
                    <div key={c.id} className={cardClass}>
                      <button type="button" className="block w-full text-left" aria-pressed={isActive} onClick={() => setActive(c.id)}>{content}</button>
                      {CATEGORY_SOLUTIONS[c.id] && <Link to="/lahendused/$slug" params={{ slug: CATEGORY_SOLUTIONS[c.id] }} className="mt-2 inline-block text-sm font-bold uppercase tracking-wider text-accent hover:underline">{tr({ et: "Lahendus →", en: "Solution →", ru: "Решение →", lv: "Risinājums →" })}</Link>}
                    </div>
                  );
                })}
              </div>
            </aside>
          </div>
        </div>
      </section>

      <PageHero
        variant="photo"
        size="compact"
        wordmark={false}
        eyebrow={t.productsPage.eyebrow}
        fitChars={3}
        title={<>EPS<span className="mt-3 block text-[0.5em] leading-tight">{tr({ et: "— soojustusplaadid", en: "— insulation boards", ru: "— теплоизоляционные плиты", lv: "— siltumizolācijas plātnes" })}</span></>}
        lede={t.productsPage.lede}
        image={{ src: "/images/hero/eps-plaadid.jpg", alt: tr({ et: "Valged EPS-soojustusplaadid virnas", en: "White EPS insulation boards in a stack", ru: "Белые плиты EPS в штабеле", lv: "Baltas EPS siltumizolācijas plātnes kaudzē" }) }}
        actions={<>
          <Link to="/documentation" className={heroButton("photo")}>{tr({ et: "Dokumendid", en: "Documents", ru: "Документы", lv: "Dokumenti" })}</Link>
          <Link to="/kasulikku" hash="juhendmaterjalid" className={heroButton("photo", "secondary")}>{tr({ et: "Juhendid", en: "Guides", ru: "Инструкции", lv: "Rokasgrāmatas" })}</Link>
        </>}
      />

    <EpsDataLink />
    </SiteLayout>
  );
}

function FilterPill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`shrink-0 rounded-full border-2 px-2.5 py-1 transition-colors ${
        active ? "border-accent bg-accent text-accent-foreground" : "border-border text-muted-foreground hover:border-accent hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}
