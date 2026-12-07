const a = { url: "/assets/plaatvundament/servaelemendid-paigaldus.webp" } as const;
const s1 = { url: "/assets/plaatvundament/tugevdatud-servaga-plaat-vundament.webp" } as const;
const s2 = { url: "/assets/plaatvundament/armeerimine-ja-betoneerimine-vundament.webp" } as const;
import { useTr } from "@/lib/i18n";

/** Illustrations from the Astro prototype (AI-enhanced, imageStatus needs-client-check): Finnfoam L-plokk LBS edge elements. */
export function PlaatvundamentImages() {
  const tr = useTr();
  const ill = tr({ et: "Illustratsioon", en: "Illustration", ru: "Иллюстрация", lv: "Ilustrācija" });
  const steps = [
    { img: s1, title: tr({ et: "1. Tugevdatud servaga plaat", en: "1. Slab with reinforced edge", ru: "1. Плита с усиленным краем", lv: "1. Plātne ar pastiprinātu malu" }),
      text: tr({ et: "Finnfoami XPS-soojusisolatsioonist moodustatud servakujuga plaat, mis tagab tugeva ja stabiilse vundamendi serva.", en: "An edge-shaped slab formed from Finnfoam XPS insulation gives the foundation a strong, stable edge.", ru: "Краевая форма из XPS-теплоизоляции Finnfoam обеспечивает прочный и стабильный край фундамента.", lv: "No Finnfoam XPS siltumizolācijas veidota malas forma nodrošina stipru un stabilu pamatu malu." }) },
    { img: s2, title: tr({ et: "2. Armeerimine ja betoneerimine", en: "2. Reinforcement and concreting", ru: "2. Армирование и бетонирование", lv: "2. Armēšana un betonēšana" }),
      text: tr({ et: "Tugevdatud serva sees paikneb armatuurvõrk ja kommunikatsioonid. Valatakse betoonplaat, mis moodustab jäiga ja vastupidava aluspinna.", en: "Rebar mesh and services sit inside the reinforced edge. The concrete slab is poured, forming a rigid, durable base.", ru: "Внутри усиленного края размещаются арматурная сетка и коммуникации. Заливается бетонная плита — жёсткое и прочное основание.", lv: "Pastiprinātās malas iekšpusē ir armatūras siets un komunikācijas. Tiek izlieta betona plātne, kas veido stingru un izturīgu pamatni." }) },
  ];
  return <section className="mt-8 grid gap-4" aria-label={tr({ et: "Plaatvundamendi pildid", en: "Slab foundation images", ru: "Изображения плитного фундамента", lv: "Plātņu pamatu attēli" })}>
    <p className="max-w-[75ch]">{tr({ et: "Pildil olev süsteem on Finnfoami toode", en: "The system shown is the Finnfoam product", ru: "На изображении — система Finnfoam", lv: "Attēlā redzamā sistēma ir Finnfoam produkts" })} <a className="underline underline-offset-4" href="https://finnfoam.ee/tooted/finnfoam-soojustusplaadid/l-plokk-lbs-plaatvundamendile/" target="_blank" rel="noopener">Finnfoam L-plokk LBS</a>{tr({ et: ", mida müüb Estplast.", en: ", sold by Estplast.", ru: ", которую продаёт Estplast.", lv: ", ko pārdod Estplast." })}</p>
    <figure><img src={a.url} width={1400} height={788} loading="lazy" decoding="async" className="h-auto w-full rounded-sm border border-border" alt={`${ill}: Finnfoam L-plokk LBS XPS edge elements on a compacted gravel bed with three drainage pipes`} /></figure>
    <div className="grid gap-3 md:grid-cols-2">{steps.map((s) => <figure key={s.title}>
      <img src={s.img.url} loading="lazy" decoding="async" className="h-auto w-full rounded-sm border border-border" alt={`${ill}: ${s.title}`} />
      <figcaption className="mt-1.5"><strong className="block">{ill}: {s.title}</strong><span className="mt-0.5 block text-sm text-muted-foreground">{s.text}</span></figcaption>
    </figure>)}</div>
  </section>;
}
