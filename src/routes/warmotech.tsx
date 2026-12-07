import { seoMeta } from "@/lib/lang-path";
import { WarmotechLogo } from "@/components/WarmotechLogo";
import { BRAND_SHARE_META } from "@/lib/share-image";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { useTr, type Tri } from "@/lib/i18n";
import { PageHero, heroButton } from "@/components/PageHero";
import { WarmotechOptimizer } from "@/components/WarmotechOptimizer";
import { Button } from "@/components/ui/button";
import { Calculator } from "lucide-react";
import hero from "@/assets/hero-slides/Multilayernaujas_5_kood_made_work.jpg.asset.json";
import site from "@/assets/warmotech-wt2-kood.made.work.jpg.asset.json";
import mframe from "@/assets/warmotech-mframe-profiliai-2160x800-kood.made.work.jpg.asset.json";
import pro from "@/assets/warmotech-prosystem-profilis-gelt-kood.made.work.jpg.asset.json";

const W = "https://www.warmotech.com/et/";
const sales = [
  { name: "Ferenc Traksler", phone: "+372 510 0494" },
  { name: "Kert Prants", phone: "+372 520 0681" },
];

const N = (et: string, en: string, ru: string): Tri => ({ et, en, ru });
const groups: { title: Tri; items: { name: Tri; note?: Tri; url: string; page?: string; img?: string; packaging?: Tri }[] }[] = [
  {
    title: N("Termoraamid", "Thermal frames", "Терморамы"),
    items: [
      { name: N("PRO ja PRO+ süsteemid", "PRO and PRO+ systems", "Системы PRO и PRO+"), note: N("Raskematele akendele soojustuskihis", "For heavier windows in the insulation layer", "Для тяжёлых окон в слое утеплителя"), url: W + "proeng", page: "pro", img: pro.url },
      { name: N("M FRAME süsteem", "M FRAME system", "Система M FRAME"), note: N("Profiilid koos metallkonsoolidega", "Profiles with metal brackets", "Профили с металлическими консолями"), url: W + "mframeeng", page: "m-frame", img: mframe.url, packaging: N("Müüakse tüki kaupa; profiili standardpikkus 2750 mm. Pakendi kogus ja välismõõdud avaldamata.", "Sold per piece; standard profile length 2750 mm. Pack quantity and outer size not published.", "Продаётся поштучно; стандартная длина профиля 2750 мм. Количество и размеры упаковки не указаны.") },
    ],
  },
  { title: N("Tõsteprofiilid", "Raising profiles", "Подставочные профили"), items: [{ name: N("Type PA FR", "Type PA FR", "Type PA FR"), note: N("Akna tõstmiseks avas", "For raising the window in the opening", "Для подъёма окна в проёме"), url: W + "papafreng" }] },
  {
    title: N("Liuguste profiilid", "Sliding door profiles", "Профили для раздвижных дверей"),
    items: [
      { name: N("Type HSN", "Type HSN", "Type HSN"), note: N("Lävepakk lükanduksele", "Threshold for a sliding door", "Порог для раздвижной двери"), url: W + "typehsneng" },
      { name: N("Type PA HS", "Type PA HS", "Type PA HS"), note: N("Lükandukse alusprofiil", "Base profile for a sliding door", "Опорный профиль раздвижной двери"), url: W + "typehseng" },
    ],
  },
  {
    title: N("Tarvikud", "Accessories", "Комплектующие"),
    items: [
      { name: N("Warmotechi liim", "Warmotech adhesive", "Клей Warmotech"), url: W + "hybridadhesiveeng", packaging: N("600 ml fooliumpakend", "600 ml foil pack", "Фольгированная упаковка 600 мл") },
      { name: N("SFS ja tüübliga kruvid", "SFS and plug screws", "Шурупы SFS и с дюбелем"), url: W + "sfsfastenereng" },
      { name: N("Kinnitus­taldrikud", "Fixing washers", "Крепёжные шайбы"), url: W + "metalwasherseng" },
    ],
  },
];

const benefits: { title: Tri; desc: Tri }[] = [
  { title: N("Külmasilla vähendamine", "Fewer thermal bridges", "Меньше мостиков холода"),
    desc: N("Termoprofiil katkestab betooni või tellise ja akna/ukse vahelise külmasilla ning vähendab soojuskadu aknasõlmes.", "The thermal profile breaks the cold bridge between concrete or brick and the window/door, cutting heat loss at the window joint.", "Термопрофиль разрывает мостик холода между бетоном или кирпичом и окном/дверью и снижает теплопотери в оконном узле.") },
  { title: N("Energiatõhusus", "Energy efficiency", "Энергоэффективность"),
    desc: N("Madalam U-väärtus paigalduskohas tähendab madalamaid küttekulusid ja paremat energiamärgist.", "A lower U-value at the installation point means lower heating bills and a better energy label.", "Более низкое значение U в месте монтажа — это меньшие расходы на отопление и лучший энергокласс.") },
  { title: N("Kondensaadi vältimine", "No condensation", "Без конденсата"),
    desc: N("Soojem siseraami pind hoiab ära niiskuse kondenseerumise ja sellega kaasneva hallituse.", "A warmer inner frame surface prevents condensation and the mould that comes with it.", "Более тёплая внутренняя поверхность рамы предотвращает конденсат и связанную с ним плесень.") },
  { title: N("Lihtne paigaldus", "Easy installation", "Простой монтаж"),
    desc: N("Eellõigatud profiilid kinnituvad otse avapõskedele — sobivad nii uusehitusele kui renoveerimisele.", "Pre-cut profiles fix straight to the reveals — for both new builds and renovation.", "Нарезанные профили крепятся прямо к откосам — подходят и для новостроек, и для реновации.") },
];

// Source: Warmotech material data (ETA-22/0454) and PRO page, warmotech.com (read 2026-11-12).
const specs: { label: Tri; value: Tri }[] = [
  { label: N("Materjal", "Material", "Материал"), value: N("Ümbertöödeldud PUR/PIR", "Recycled PUR/PIR", "Переработанный PUR/PIR") },
  { label: N("Tihedus", "Density", "Плотность"), value: N("550 kg/m³", "550 kg/m³", "550 кг/м³") },
  { label: N("Euroopa tehniline hinnang", "European Technical Assessment", "Европейская техническая оценка"), value: N("ETA-22/0454", "ETA-22/0454", "ETA-22/0454") },
  { label: N("Eeldatav kasutusiga", "Expected service life", "Ожидаемый срок службы"), value: N("≥ 25 aastat", "≥ 25 years", "≥ 25 лет") },
  { label: N("Emissiooniklass", "Emission class", "Класс эмиссии"), value: N("M1, formaldehüüdivaba", "M1, formaldehyde-free", "M1, без формальдегида") },
  { label: N("PRO profiili U", "PRO profile U", "U профиля PRO"), value: N("alates 0,61 W/(m²·K)", "from 0.61 W/(m²·K)", "от 0,61 Вт/(м²·К)") },
];

export const Route = createFileRoute("/warmotech")({
  head: ({ match }) => ({
    meta: [
      ...seoMeta(match.context.lang, { et: ["Warmotech — termoraamid ja profiilid akendele | Estplast", "Warmotech PRO, PRO+, M FRAME, PA FR, HSN ja PA HS profiilid akende ja lükanduste paigaldamiseks soojustuskihti. Helista müüjale."], en: ["Warmotech — thermal frames and profiles for windows | Estplast", "Warmotech PRO, PRO+, M FRAME, PA FR, HSN and PA HS profiles for installing windows and sliding doors within the insulation layer. Call our sales team."], ru: ["Warmotech — термопрофили и рамы для окон | Estplast", "Профили Warmotech PRO, PRO+, M FRAME, PA FR, HSN и PA HS для монтажа окон и раздвижных дверей в слое утеплителя. Позвоните продавцу."] }),
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }, ...BRAND_SHARE_META,
    ],
  }),
  component: Page,
});

function Call({ big }: { big?: boolean }) {
  return (
    <div className="flex flex-wrap gap-3">
      {sales.map((s) => (
        <a
          key={s.phone}
          href={`tel:${s.phone.replace(/\s/g, "")}`}
          className={`rounded-sm bg-accent font-bold uppercase text-accent-foreground ${big ? "px-6 py-4 text-lg" : "px-4 py-3"}`}
        >
          ☎ {s.name.split(" ")[0]} · {s.phone}
        </a>
      ))}
    </div>
  );
}

function Page() {
  const tr = useTr();
  return (
    <SiteLayout>
      <PageHero
        variant="photo"
        wordmark={false}
        above={<WarmotechLogo className="h-9 w-auto md:h-11" />}
        eyebrow={tr({ et: "Aknad ja uksed", en: "Windows and doors", ru: "Окна и двери" })}
        title={tr({ et: "Termoprofiilid akende paigaldamiseks", en: "Thermal profiles for window installation", ru: "Термопрофили для монтажа окон" })}
        lede={tr({ et: "Termoraamid ja profiilid, millega aken või lükanduks paigaldatakse soojustuskihti — ilma külmasillata. Küsi hinda otse müüjalt.", en: "Thermal frames and profiles for installing a window or sliding door in the insulation layer — without a cold bridge. Ask our sales team for a price.", ru: "Терморамы и профили для монтажа окна или раздвижной двери в слой утеплителя — без мостика холода. Цену уточните у продавца." })}
        image={{ src: site.url, alt: tr({ et: "Warmotechi termoraamid ja konsoolid aknaava ümber", en: "Warmotech thermal frames and brackets around a window opening", ru: "Терморамы и консоли Warmotech вокруг оконного проёма" }) }}
        actions={<>
          <Button asChild variant="outline" className="h-auto min-h-14 whitespace-normal border-band-foreground/50 bg-band/70 py-3 text-band-foreground hover:bg-band hover:text-band-foreground"><Link to="/warmotech/optimaator"><Calculator />{tr({ et: "Ava projekti optimaator", en: "Open project optimator", ru: "Открыть оптиматор проекта", lv: "Atvērt projekta optimatoru" })}</Link></Button>
          <Button asChild className="h-auto min-h-14 whitespace-normal bg-band-foreground px-7 py-3 text-lg font-bold text-band hover:bg-band-foreground/90"><Link to="/kontakt">{tr({ et: "Küsi pakkumist", en: "Request a quote", ru: "Запросить цену", lv: "Pieprasīt cenu" })}</Link></Button>
          <a href={W + "productsforwindows"} target="_blank" rel="noopener noreferrer" className={heroButton("photo", "secondary")}>warmotech.com ↗</a>
        </>}
      />

      {/* Phones and tablets: key benefits right under the call buttons */}
      <section className="border-b-2 border-border lg:hidden">
        <div className="container-editorial py-10">
          <h2 className="font-display text-2xl uppercase">{tr({ et: "Miks Warmotech?", en: "Why Warmotech?", ru: "Почему Warmotech?" })}</h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {benefits.map((b) => (
              <div key={b.title.et} className="rounded-sm border-2 border-border bg-muted/40 p-4">
                <div className="font-display text-[clamp(0.95rem,5.4vw,1.125rem)] uppercase leading-tight md:text-lg">{tr(b.title)}</div>
                <p className="mt-1 text-base text-foreground/80">{tr(b.desc)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-editorial py-12 md:py-16">
        {groups.map((g) => (
          <div key={g.title.et} className="mb-10">
            <h2 className="font-display text-[clamp(1.5rem,8vw,1.875rem)] uppercase md:text-4xl">{tr(g.title)}</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {g.items.map((p) => (
                <article key={p.url} className="min-w-0 rounded-sm border-2 border-border p-5 hover:border-accent">
                  {p.img && <img src={p.img} alt={tr(p.name)} loading="lazy" className="mb-4 h-40 w-full object-contain" />}
                  <h3 className=" break-words font-display text-2xl uppercase">{tr(p.name)}</h3>
                  {p.note && <p className="mt-1 text-base">{tr(p.note)}</p>}
                  <dl className="mt-4 space-y-2 border-t border-border pt-3 text-base">
                    <div><dt className="font-semibold">{tr({ et: "Pakend / müügiühik", en: "Pack / sales unit", ru: "Упаковка / единица продажи" })}</dt><dd>{p.packaging ? tr(p.packaging) : "–"}</dd></div>
                    <div><dt className="font-semibold">{tr({ et: "Pakendi kaal", en: "Pack weight", ru: "Вес пачки" })}</dt><dd>{"–"}</dd></div>
                  </dl>
                  <div className="mt-4 flex flex-wrap gap-3">
                    {p.page && <Link to="/warmotech/$slug" params={{ slug: p.page }} className="rounded-sm border-2 border-accent px-4 py-3 font-bold uppercase">{tr({ et: "Loe lähemalt →", en: "Read more →", ru: "Подробнее →" })}</Link>}
                    {p.page && <a href="#optimaator" className="rounded-sm border-2 border-border px-4 py-3 font-bold uppercase">{tr({ et: "Arvuta kogus ↓", en: "Calculate amount ↓", ru: "Рассчитать количество ↓" })}</a>}
                    <a
                      href={`tel:${sales[0].phone.replace(/\s/g, "")}`}
                      className="rounded-sm bg-accent px-4 py-3 font-bold uppercase text-accent-foreground"
                    >
                      {tr({ et: "Helista · küsi hinda", en: "Call · ask for price", ru: "Позвонить · узнать цену" })}
                    </a>
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-sm border-2 border-border px-4 py-3 font-bold uppercase"
                    >
                      {tr({ et: "Tooteleht", en: "Product page", ru: "Страница товара" })} ↗
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ))}
      </section>

      <WarmotechOptimizer />

      <section className="container-editorial py-12 md:py-16">
        <img
          src={hero.url}
          alt={tr({ et: "Warmotech termoprofiilide valik", en: "A selection of Warmotech thermal profiles", ru: "Подборка термопрофилей Warmotech", lv: "Warmotech termoprofiilu klāsts" })}
          loading="lazy"
          className="w-full rounded-sm object-contain"
        />
        <div className="mt-10 rounded-sm border-2 border-border bg-muted/40 p-6 dashed-bg">
          <h2 className="font-display text-3xl uppercase">{tr({ et: "Helista — vastame kohe", en: "Call — we answer right away", ru: "Звоните — ответим сразу" })}</h2>
          <div className="mt-4">
            <Call big />
          </div>
        </div>
      </section>

      {/* TECHNICAL — lower part of the page */}
      <section className="border-t-2 border-border bg-muted/40">
        <div className="container-editorial py-12 md:py-16">
          <h2 className="hidden font-display text-3xl uppercase md:text-4xl lg:block">{tr({ et: "Miks Warmotech?", en: "Why Warmotech?", ru: "Почему Warmotech?" })}</h2>
          <div className="mt-6 hidden grid-cols-1 gap-4 md:grid-cols-2 lg:grid">
            {benefits.map((b) => (
              <div key={b.title.et} className="rounded-sm border-2 border-border bg-background p-5">
                <div className="font-display text-xl uppercase leading-tight">{tr(b.title)}</div>
                <p className="mt-2 text-base text-foreground/80">{tr(b.desc)}</p>
              </div>
            ))}
          </div>

          <h2 className="font-display text-3xl uppercase md:text-4xl lg:mt-12">{tr({ et: "Tehnilised andmed", en: "Technical data", ru: "Технические данные" })}</h2>
          <dl className="mt-6 grid grid-cols-1 border-y-2 border-border md:grid-cols-2 md:gap-x-8">
            {specs.map((s) => (
              <div key={s.label.et} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-border px-2 py-4">
                <dt className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{tr(s.label)}</dt>
                <dd className="ml-auto min-w-0 break-words text-right font-display text-lg uppercase">{tr(s.value)}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/andmed/$brand"
              params={{ brand: "warmotech" }}
              className="rounded-sm border-2 border-foreground px-5 py-3 font-bold uppercase"
            >
              {tr({ et: "Kõik tooted · andmed →", en: "All products · data →", ru: "Все товары · данные →" })}
            </Link>
            <a
              href="https://warmotech.com"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-sm border-2 border-border px-5 py-3 font-bold uppercase"
            >
              warmotech.com ↗
            </a>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
