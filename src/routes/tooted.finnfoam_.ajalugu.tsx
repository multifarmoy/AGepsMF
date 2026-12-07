import { seoMeta } from "@/lib/lang-path";
import { createFileRoute } from "@tanstack/react-router";
import { BRAND_SHARE_META } from "@/lib/share-image";
import { SiteLayout } from "@/components/SiteLayout";
import { PageHero } from "@/components/PageHero";
import { FinnfoamSubnav } from "@/components/FinnfoamSections";
import { useTr } from "@/lib/i18n";
import { FINNFOAM_HISTORY, FINNFOAM_HISTORY_SOURCES } from "@/content/finnfoam-history";

export const Route = createFileRoute("/tooted/finnfoam_/ajalugu")({
  head: ({ match }) => ({ meta: [
    ...seoMeta(match.context.lang, { et: ["Finnfoam ajalugu 1971–2022 | Estplast", "Garaažist alanud pereettevõte: 1971 esimesed EPS-torukatted, 1982 Finnfoam Oy ja XPS, 2019 Estplast kontserni."], en: ["Finnfoam history 1971–2022 | Estplast", "A family business that started in a garage: first EPS pipe sections in 1971, Finnfoam Oy and XPS in 1982, Estplast joins the group in 2019."], ru: ["История Finnfoam 1971–2022 | Estplast", "Семейная компания, начавшаяся в гараже: 1971 — первая трубная изоляция EPS, 1982 — Finnfoam Oy и XPS, 2019 — Estplast в концерне."], lv: ["Finnfoam vēsture 1971–2022 | Estplast", "Ģimenes uzņēmums, kas sākās garāžā: 1971 pirmās EPS čaulas, 1982 Finnfoam Oy un XPS, 2019 Estplast pievienojas koncernam."] }),
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }, ...BRAND_SHARE_META,
  ] }),
  component: HistoryPage,
});

function HistoryPage() {
  const tr = useTr();
  return <SiteLayout>
    <PageHero variant="photo" eyebrow="Finnfoam"
      title={tr({ et: "Finnfoam ajalugu", en: "Finnfoam history", ru: "История Finnfoam", lv: "Finnfoam vēsture" })}
      lede={tr({ et: "Algus 1971 garaažis, Finnfoam Oy asutati 1982. Pereettevõte, mis on teinud soojustust üle 50 aasta.", en: "It began in a garage in 1971; Finnfoam Oy was founded in 1982. A family business making insulation for over 50 years.", ru: "Начало — гараж в 1971 году; Finnfoam Oy основана в 1982 году. Семейная компания, производящая утеплитель более 50 лет.", lv: "Sākums 1971. gadā garāžā; Finnfoam Oy dibināts 1982. gadā. Ģimenes uzņēmums, kas ražo siltumizolāciju vairāk nekā 50 gadus." })}
      image={{ src: "/images/hero/finnfoam-vundament.jpg", alt: tr({ et: "Finnfoami XPS-plaadid vundamendil", en: "Finnfoam XPS boards on a foundation", ru: "Плиты Finnfoam XPS на фундаменте", lv: "Finnfoam XPS plātnes uz pamatiem" }), position: "70% center" }}
    />
    <FinnfoamSubnav current="history" />
    <section><div className="container-editorial py-10 md:py-14">
      <ol className="relative ml-2 max-w-3xl border-l-2 border-border">
        {FINNFOAM_HISTORY.map((h) => <li key={h.year} className="relative pb-6 pl-6 last:pb-0">
          <span aria-hidden className={`absolute -left-[7px] top-2 h-3 w-3 rounded-full ${h.key || h.estplast ? "bg-accent" : "bg-border"}`} />
          <div className={`rounded-sm border-2 p-4 ${h.estplast ? "border-accent bg-accent/10" : "border-border bg-card"}`}>
            <p className={`font-display text-2xl ${h.key ? "text-accent" : ""}`}>{h.year}</p>
            <p className="mt-1 text-base leading-relaxed text-body-soft">{tr(h.text)}</p>
          </div>
        </li>)}
      </ol>
      <p className="mt-10 text-sm text-muted-foreground">{tr({ et: "Allikas", en: "Source", ru: "Источник", lv: "Avots" })}: {FINNFOAM_HISTORY_SOURCES.map((s, i) => <span key={s}>{i ? " · " : ""}<a href={s} target="_blank" rel="noopener noreferrer" className="underline">{s.replace(/^https:\/\/|\/$/g, "")}</a></span>)}</p>
    </div></section>
  </SiteLayout>;
}
