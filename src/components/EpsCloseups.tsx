import { Link } from "@tanstack/react-router";
const eps60 = { url: "/assets/solutions/eps60_closeup.jpg" } as const;
const eps100 = { url: "/assets/solutions/eps100_closeup.jpg" } as const;
const eps200 = { url: "/assets/solutions/eps200_closeup.jpg" } as const;
const silver = { url: "/assets/solutions/silver_closeup.jpg" } as const;
import { useTr } from "@/lib/i18n";

/** AI close-up illustrations of EPS bead structure per grade — captioned as illustrations, no density claims. */
const ITEMS = [
  { src: eps60.url, slug: "eps-60", name: "EPS 60", t: { et: "Suuremad helmed, kergem plaat — seinad, katuslaed.", en: "Larger beads, lighter board — walls, ceilings.", ru: "Крупнее гранулы, легче плита — стены, перекрытия.", lv: "Lielākas granulas, vieglāka plātne — sienas, pārsegumi." } },
  { src: eps100.url, slug: "eps-100", name: "EPS 100", t: { et: "Tihedamalt sulanud helmed — põrandad, vundament.", en: "More tightly fused beads — floors, foundations.", ru: "Плотнее спаянные гранулы — полы, фундаменты.", lv: "Ciešāk saķepušas granulas — grīdas, pamati." } },
  { src: eps200.url, slug: "eps-200-perimeeter-pluss", name: "EPS 200", t: { et: "Väikesed, tihedad helmed — suur koormus.", en: "Small, dense beads — heavy loads.", ru: "Мелкие плотные гранулы — высокие нагрузки.", lv: "Mazas, blīvas granulas — lielas slodzes." } },
  { src: silver.url, slug: "eps-60-silver", name: "EPS Silver", t: { et: "Grafiidiosakesed peegeldavad soojuskiirgust — väiksem λ.", en: "Graphite particles reflect heat radiation — lower λ.", ru: "Частицы графита отражают тепловое излучение — ниже λ.", lv: "Grafīta daļiņas atstaro siltuma starojumu — zemāks λ." } },
];

export function EpsCloseups({ compact = false }: { compact?: boolean }) {
  const tr = useTr();
  return <section className="border-t-2 border-border"><div className={`container-editorial ${compact ? "py-6 md:py-8" : "py-10 md:py-14"}`}>
    <h2 className={`font-display uppercase ${compact ? "text-2xl" : "text-3xl"}`}>{tr({ et: "EPS lähivaates", en: "EPS up close", ru: "EPS крупным планом", lv: "EPS tuvplānā" })}</h2>
    <p className={`mt-2 max-w-2xl text-body-soft ${compact ? "text-sm leading-snug" : ""}`}>{tr({ et: "Plaat koosneb kokku sulanud helmestest, iga helmes on täis suletud õhupoore. Mida tugevam mark, seda tihedam struktuur.", en: "A board is made of fused beads, each full of closed air cells. The stronger the grade, the denser the structure.", ru: "Плита состоит из спаянных гранул, каждая заполнена закрытыми воздушными ячейками. Чем прочнее марка, тем плотнее структура.", lv: "Plātne sastāv no saķepušām granulām, katra pilna ar slēgtām gaisa porām. Jo stiprāka marka, jo blīvāka struktūra." })}</p>
    <ul className={`${compact ? "mt-4 gap-3" : "mt-6 gap-4"} grid grid-cols-2 lg:grid-cols-4`}>{ITEMS.map((it) => <li key={it.slug} className="min-w-0">
      <Link to="/products/$slug" params={{ slug: it.slug }} className={`block rounded-sm border-2 border-border hover:border-accent ${compact ? "p-1.5" : "p-2"}`}>
        <img src={it.src} alt={`${it.name} — ${tr(it.t)}`} width={800} height={800} loading="lazy" className={`w-full rounded-sm bg-muted object-cover ${compact ? "aspect-[4/3]" : "aspect-square"}`} />
        <b className={`mt-2 block ${compact ? "text-sm" : ""}`}>{it.name}</b><span className={`${compact ? "text-xs leading-snug" : "text-sm"} text-body-soft`}>{tr(it.t)}</span>
      </Link></li>)}</ul>
    <p className="mt-3 text-xs text-muted-foreground">{tr({ et: "Illustratsioonid, mitte mikroskoobifotod.", en: "Illustrations, not microscope photos.", ru: "Иллюстрации, а не микроснимки.", lv: "Ilustrācijas, nevis mikroskopa fotoattēli." })}</p>
  </div></section>;
}
