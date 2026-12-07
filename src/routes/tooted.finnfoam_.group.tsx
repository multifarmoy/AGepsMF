import { seoMeta } from "@/lib/lang-path";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BRAND_SHARE_META } from "@/lib/share-image";
import { SiteLayout } from "@/components/SiteLayout";
import { PageHero } from "@/components/PageHero";
import { FinnfoamSubnav } from "@/components/FinnfoamSections";
import { useTr } from "@/lib/i18n";

const SOURCE = "https://finnfoam.ee/kontsern/";

export const Route = createFileRoute("/tooted/finnfoam_/group")({
  head: ({ match }) => ({ meta: [
    ...seoMeta(match.context.lang, { et: ["Finnfoam kontsern — ajalugu ja tehased | Estplast", "Finnfoam on Soome pereettevõte aastast 1982 ja üks juhtivaid plastipõhiste soojustusmaterjalide tootjaid. Estplast kuulub Finnfoam kontserni."], en: ["The Finnfoam group — history and plants | Estplast", "Finnfoam is a Finnish family company founded in 1982 and a leading maker of plastic-based insulation. Estplast is part of the Finnfoam group."], ru: ["Концерн Finnfoam — история и заводы | Estplast", "Finnfoam — финская семейная компания, основанная в 1982 году, один из ведущих производителей утеплителей на основе пластика. Estplast входит в концерн."], lv: ["Finnfoam koncerns — vēsture un rūpnīcas | Estplast", "Finnfoam ir Somijas ģimenes uzņēmums, dibināts 1982. gadā, un viens no vadošajiem plastmasas siltumizolācijas ražotājiem. Estplast ir koncerna daļa."] }),
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }, ...BRAND_SHARE_META,
  ] }),
  component: GroupPage,
});

const COMPANIES = [
  ["Finnfoam Oy", "FI", "https://finnfoam.fi/"],
  ["Styroplast Oy", "FI", "https://www.styroplast.fi/yhteystiedot"],
  ["Finnfoam AB", "SE", "https://finnfoam.se/kontakt/"],
  ["Cellterm AB", "SE", "https://cellterm.se/"],
  ["Estplast OÜ", "EE", "https://estplast.ee/est/kontakt/"],
  ["Finnfoam UAB", "LT", "https://finnfoam.lt/finnfoam"],
  ["Finnfoam Sp. z o.o.", "PL", "https://www.finnfoam.pl/"],
  ["Finnfoam S.L.", "ES", "https://www.finnfoam.es/"],
  ["Warmotech UAB", "LT", "https://www.warmotech.com/"],
] as const;

function GroupPage() {
  const tr = useTr();
  const country = (c: string) => tr({
    FI: { et: "Soome", en: "Finland", ru: "Финляндия", lv: "Somija" }, SE: { et: "Rootsi", en: "Sweden", ru: "Швеция", lv: "Zviedrija" },
    EE: { et: "Eesti", en: "Estonia", ru: "Эстония", lv: "Igaunija" }, LT: { et: "Leedu", en: "Lithuania", ru: "Литва", lv: "Lietuva" },
    PL: { et: "Poola", en: "Poland", ru: "Польша", lv: "Polija" }, ES: { et: "Hispaania", en: "Spain", ru: "Испания", lv: "Spānija" },
  }[c] ?? { et: c, en: c, ru: c, lv: c });
  const facts = [
    ["1971", tr({ et: "tegevuse algus", en: "first production", ru: "начало деятельности", lv: "darbības sākums" })],
    ["1982", tr({ et: "asutamisaasta", en: "founded", ru: "год основания", lv: "dibināšanas gads" })],
    ["350", tr({ et: "töötajat kontsernis (2024)", en: "group employees (2024)", ru: "сотрудников концерна (2024)", lv: "koncerna darbinieki (2024)" })],
    ["189,4 M€", tr({ et: "kontserni käive (2025)", en: "group turnover (2025)", ru: "оборот концерна (2025)", lv: "koncerna apgrozījums (2025)" })],
    ["2,1 M m³", tr({ et: "XPS-i aastas Salo tehases", en: "XPS a year at the Salo plant", ru: "XPS в год на заводе в Сало", lv: "XPS gadā Salo rūpnīcā" })],
  ];
  return <SiteLayout>
    <PageHero variant="photo" eyebrow="Finnfoam"
      title={tr({ et: "Finnfoam kontsern", en: "The Finnfoam group", ru: "Концерн Finnfoam", lv: "Finnfoam koncerns" })}
      lede={tr({ et: "Parimad soojustuslahendused igas olukorras. Estplast kuulub Finnfoam kontserni.", en: "The best insulation solutions for every situation. Estplast is part of the Finnfoam group.", ru: "Лучшие решения для утепления в любой ситуации. Estplast входит в концерн Finnfoam.", lv: "Labākie siltumizolācijas risinājumi jebkurā situācijā. Estplast ir daļa no Finnfoam koncerna." })}
      image={{ src: "/images/hero/finnfoam-vundament.jpg", alt: tr({ et: "Finnfoami XPS-plaadid vundamendil", en: "Finnfoam XPS boards on a foundation", ru: "Плиты Finnfoam XPS на фундаменте", lv: "Finnfoam XPS plātnes uz pamatiem" }), position: "70% center" }}
    />
    <FinnfoamSubnav current="group" />
    <section className="border-b-2 border-border"><div className="container-editorial py-12 md:py-16">
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {facts.map(([v, l]) => <div key={l} className="rounded-sm border-2 border-border bg-card p-5"><dt className="sr-only">{l}</dt><dd className="font-display text-4xl text-accent">{v}</dd><p className="mt-1 text-base">{l}</p></div>)}
      </dl>
      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <div className="min-w-0">
          <h2 className="font-display text-3xl uppercase">{tr({ et: "Ajalugu", en: "History", ru: "История", lv: "Vēsture" })}</h2>
          <p className="mt-4 text-base leading-relaxed">{tr({ et: "Finnfoam asutati 1982. aastal ja on oma enam kui 40-aastase ajaloo jooksul kasvanud üheks juhtivaks plastipõhiste soojustusmaterjalide tootjaks. Pädevus soojustuse alal tuleneb Soome kliimast. Kontsern on tuntud kvaliteedi, tootearenduse ja usaldusväärsuse poolest.", en: "Finnfoam was founded in 1982 and over more than 40 years has grown into one of the leading makers of plastic-based insulation. Its insulation know-how comes from the Finnish climate. The group is known for quality, product development and reliability.", ru: "Finnfoam основан в 1982 году и за более чем 40 лет стал одним из ведущих производителей утеплителей на основе пластика. Компетенция в утеплении происходит из финского климата. Концерн известен качеством, разработками и надёжностью.", lv: "Finnfoam dibināts 1982. gadā un vairāk nekā 40 gadu laikā izaudzis par vienu no vadošajiem plastmasas siltumizolācijas ražotājiem. Zināšanas siltumizolācijā nāk no Somijas klimata. Koncerns ir pazīstams ar kvalitāti, produktu attīstību un uzticamību." })}</p>
          <p className="mt-4 text-base leading-relaxed">{tr({ et: "Juriidiliselt asutati Finnfoam Oy 1982, kuid tegevus algas juba 1971, kui Jorma Nieminen hakkas garaažis EPS-torukatteid tootma.", en: "Finnfoam Oy was legally founded in 1982, but the business began in 1971, when Jorma Nieminen started making EPS pipe sections in his garage.", ru: "Юридически Finnfoam Oy основана в 1982 году, но деятельность началась в 1971 году, когда Йорма Ниеминен начал выпускать в гараже трубную изоляцию из EPS.", lv: "Juridiski Finnfoam Oy dibināts 1982. gadā, bet darbība sākās jau 1971. gadā, kad Jorma Nieminens garāžā sāka ražot EPS cauruļu čaulas." })} <Link to="/tooted/finnfoam/ajalugu" className="font-bold text-accent underline underline-offset-4">{tr({ et: "Vaata ajalugu", en: "See the history", ru: "Смотреть историю", lv: "Skatīt vēsturi" })} →</Link></p>
          <p className="mt-4 text-base leading-relaxed">{tr({ et: "Kontserni põhitoode on Finnfoami XPS-soojustusplaadid. FF-EPS, FF-PIR ja Finnfoam (XPS) tootmisliinid on välja töötatud nii, et iga paksusega plaat saaks optimeeritud omadused ja tarne oleks kiire. Tootmine toimub Soomes, Rootsis, Eestis, Leedus ja Hispaanias.", en: "The group's core product is Finnfoam XPS insulation board. The FF-EPS, FF-PIR and Finnfoam (XPS) lines are designed to give optimised properties at every thickness and fast delivery. Production runs in Finland, Sweden, Estonia, Lithuania and Spain.", ru: "Основной продукт концерна — плиты Finnfoam XPS. Линии FF-EPS, FF-PIR и Finnfoam (XPS) спроектированы так, чтобы плиты любой толщины имели оптимальные свойства и быструю поставку. Производство — в Финляндии, Швеции, Эстонии, Литве и Испании.", lv: "Koncerna galvenais produkts ir Finnfoam XPS siltumizolācijas plātnes. FF-EPS, FF-PIR un Finnfoam (XPS) līnijas izstrādātas tā, lai jebkura biezuma plātnēm būtu optimālas īpašības un ātra piegāde. Ražošana notiek Somijā, Zviedrijā, Igaunijā, Lietuvā un Spānijā." })}</p>
          <p className="mt-4 text-base leading-relaxed">{tr({ et: "Finnfoam osaleb maailma esimeses projektis, kus toidu- ja söödatootmise kõrvalsaadustest valmistatakse komposteeritavat bioplasti; piloottehas ehitati Uusikaupunkisse aastatel 2021–2022 koos Brightplusi, VTT ja Nordic Soyaga.", en: "Finnfoam takes part in the world's first project making compostable bioplastic from food and feed by-products; the pilot plant was built in Uusikaupunki in 2021–2022 with Brightplus, VTT and Nordic Soya.", ru: "Finnfoam участвует в первом в мире проекте по производству компостируемого биопластика из побочных продуктов пищевой и кормовой промышленности; пилотный завод построен в Уусикаупунки в 2021–2022 годах вместе с Brightplus, VTT и Nordic Soya.", lv: "Finnfoam piedalās pasaulē pirmajā projektā, kurā no pārtikas un lopbarības blakusproduktiem ražo kompostējamu bioplastmasu; izmēģinājuma rūpnīca uzbūvēta Uusikaupunki 2021.–2022. gadā kopā ar Brightplus, VTT un Nordic Soya." })}</p>
          <p className="mt-4 text-base">{tr({ et: "Juhtkond", en: "Management", ru: "Руководство", lv: "Vadība" })}: Henri Nieminen ({tr({ et: "tegevdirektor", en: "CEO", ru: "генеральный директор", lv: "izpilddirektors" })}), Teppo Nieminen ({tr({ et: "juhatuse esimees", en: "Chairman of the Board", ru: "председатель правления", lv: "valdes priekšsēdētājs" })}), Finnfoam Oy.</p>
        </div>
        <div className="min-w-0">
          <h2 className="font-display text-3xl uppercase">{tr({ et: "Kontserni ettevõtted", en: "Group companies", ru: "Компании концерна", lv: "Koncerna uzņēmumi" })}</h2>
          <ul className="mt-4 grid gap-2">
            {COMPANIES.map(([n, c, href]) => <li key={n} className={`rounded-sm border-2 transition-colors ${n.startsWith("Estplast") ? "border-accent bg-accent/10 font-bold" : "border-border bg-card"} hover:border-accent`}><a href={href} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-3 px-4 py-3"><span className="min-w-0 underline-offset-4 hover:underline">{n} <span className="text-accent" aria-hidden>↗</span></span><span className="shrink-0 text-sm text-muted-foreground">{country(c)}</span></a></li>)}
          </ul>
          <a href="https://www.youtube.com/watch?v=eatwjVKZffw" target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex rounded-sm border-2 border-accent px-4 py-3 font-bold uppercase">{tr({ et: "Vaata kontserni tutvustavat videot", en: "Watch the group video", ru: "Видео о концерне", lv: "Skatīt koncerna video" })} ↗</a>
        </div>
      </div>
      <p className="mt-10 text-sm text-muted-foreground">{tr({ et: "Allikas", en: "Source", ru: "Источник", lv: "Avots" })}: <a href={SOURCE} target="_blank" rel="noopener noreferrer" className="underline">finnfoam.ee/kontsern</a></p>
    </div></section>
  </SiteLayout>;
}
