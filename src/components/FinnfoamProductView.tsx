import { PlaatvundamentImages } from "@/components/PlaatvundamentImages";
import { productIntro } from "@/content/product-extra";
import { BrandProductPage } from "@/components/BrandProductPage";
import type { XpsProduct } from "@/content/finnfoam-xps";
import { finnfoamXpsI18n } from "@/content/finnfoam-xps";
import { finnfoamXpsSpecs, type XpsSpecKey, type XpsSpecRow } from "@/content/finnfoam-xps-specs";
import { useT, useTr, type Tri } from "@/lib/i18n";

/** Row labels for the per-class table; order = display order. */
const ROWS: [XpsSpecKey, Tri][] = [
  ["lambdaD", { et: "Soojusjuhtivus, deklareeritud λD", en: "Declared thermal conductivity λD", ru: "Заявленная теплопроводность λD" , lv: "Deklarētā siltumvadītspēja λD" }],
  ["lambdaUDry", { et: "λU, kuivad tarindid", en: "λU, dry structures", ru: "λU, сухие конструкции" , lv: "λU, sausas konstrukcijas" }],
  ["lambdaUFrost", { et: "λU, külmatõke", en: "λU, frost insulation", ru: "λU, защита от промерзания" , lv: "λU, aizsardzība pret salu" }],
  ["lambdaUGround", { et: "λU, pinnasel aluspõrand", en: "λU, floor on ground", ru: "λU, пол по грунту" , lv: "λU, grīda uz grunts" }],
  ["lambdaURoof", { et: "λU, pööratud katus", en: "λU, inverted roof", ru: "λU, инверсионная кровля" , lv: "λU, inversais jumts" }],
  ["cs20", { et: "Survetugevus 10% deformatsioonil, 20 mm", en: "Compressive strength at 10% deformation, 20 mm", ru: "Прочность на сжатие при 10% деформации, 20 мм" , lv: "Spiedes stiprība pie 10% deformācijas, 20 mm" }],
  ["cs30", { et: "Survetugevus 10% deformatsioonil, ≥ 30 mm", en: "Compressive strength at 10% deformation, ≥ 30 mm", ru: "Прочность на сжатие при 10% деформации, ≥ 30 мм" , lv: "Spiedes stiprība pie 10% deformācijas, ≥ 30 mm" }],
  ["creep", { et: "Roomedeformatsioon 50 aasta jooksul", en: "Compressive creep over 50 years", ru: "Ползучесть при сжатии за 50 лет" , lv: "Šļūde spiedē 50 gadu laikā" }],
  ["dimStab", { et: "Mõõtmete stabiilsus", en: "Dimensional stability", ru: "Стабильность размеров" , lv: "Izmēru stabilitāte" }],
  ["waterImm", { et: "Veeimavus pikaajalisel uputamisel", en: "Water absorption, long-term immersion", ru: "Водопоглощение при длительном погружении" , lv: "Ūdens absorbcija ilgstošā iegremdēšanā" }],
  ["waterDiff", { et: "Veeimavus difusioonil", en: "Water absorption by diffusion", ru: "Водопоглощение при диффузии" , lv: "Ūdens absorbcija difūzijas ceļā" }],
  ["freezeThaw", { et: "Külmumis-sulamiskindlus", en: "Freeze–thaw resistance", ru: "Стойкость к замораживанию–оттаиванию" , lv: "Izturība pret sasaldēšanu un atkausēšanu" }],
  ["vapour", { et: "Veeauru takistustegur μ", en: "Water vapour resistance factor μ", ru: "Коэффициент сопротивления паропроницанию μ" , lv: "Ūdens tvaika difūzijas pretestības koeficients μ" }],
  ["capillarity", { et: "Kapillaarsus", en: "Capillarity", ru: "Капиллярность" , lv: "Kapilaritāte" }],
  ["fire", { et: "Tuletundlikkusklass", en: "Reaction to fire", ru: "Класс реакции на огонь" , lv: "Ugunsreakcija" }],
  ["expansion", { et: "Soojuspaisumine", en: "Thermal expansion", ru: "Тепловое расширение" , lv: "Termiskā izplešanās" }],
  ["temp", { et: "Kasutustemperatuur", en: "Service temperature", ru: "Температура эксплуатации" , lv: "Ekspluatācijas temperatūra" }],
  ["emission", { et: "Siseõhu heiteklass", en: "Indoor emission class", ru: "Класс эмиссии в воздух помещений" , lv: "Emisiju klase iekštelpu gaisā" }],
  ["length", { et: "Pikkus", en: "Length", ru: "Длина" , lv: "Garums" }],
  ["width", { et: "Laius", en: "Width", ru: "Ширина" , lv: "Platums" }],
  ["thickness", { et: "Paksus", en: "Thickness", ru: "Толщина" , lv: "Biezums" }],
];

function XpsClassTable({ slug }: { slug: string }) {
  const tr = useTr();
  const classes = finnfoamXpsSpecs[slug];
  if (!classes?.length) return null;
  const unit = (u: string) => u === "t%" || u === "til.-%" ? tr({ et: "mahu-%", en: "vol-%", ru: "об. %" , lv: "tilp. %" }) : u === "C°" ? "°C" : u === "W/(m K)" ? "W/(m·K)" : u === "mm/(m K)" ? "mm/(m·K)" : u === "μ" ? "" : u;
  const cell = (r?: XpsSpecRow) => r ? <><span className="font-semibold">{r.value}{unit(r.unit) ? ` ${unit(r.unit)}` : ""}</span>{r.code && <span className="block text-sm text-muted-foreground">{r.code}</span>}</> : <span className="text-muted-foreground">—</span>;
  const rows = ROWS.filter(([k]) => classes.some((c) => c.rows[k]));
  const hasNpd = classes.some((c) => c.rows.fire?.value === "NPD");
  const lambdaUNote = classes.find((c) => c.lambdaUNote)?.lambdaUNote;
  return <section className="border-t-2 border-border"><div className="container-editorial py-10 md:py-14">
    <h2 className="font-display text-3xl uppercase">{tr({ et: "Tehnilised andmed klasside kaupa", en: "Technical data by class", ru: "Технические данные по классам" , lv: "Tehniskie dati pa klasēm" })}</h2>
    <div className="mt-6 max-w-full overflow-x-auto border border-border" tabIndex={0} role="region" aria-label={tr({ et: "Tehnilised andmed klasside kaupa", en: "Technical data by class", ru: "Технические данные по классам" , lv: "Tehniskie dati pa klasēm" })}>
      <table className="w-full min-w-[640px] border-collapse text-left text-base">
        <caption className="bg-muted p-3 text-left text-sm text-muted-foreground">{tr({ et: "Allikas: tootja tooteleht finnfoam.ee, loetud 28.10.2026. Väärtused nagu tootja avaldab.", en: "Source: manufacturer product page finnfoam.ee, read 28 Oct 2026. Values as published by the maker.", ru: "Источник: страница производителя finnfoam.ee, прочитано 28.10.2026. Значения — как публикует производитель." , lv: "Avots: ražotāja produkta lapa finnfoam.ee, skatīta 2026. gada 28. oktobrī. Vērtības norādītas atbilstoši ražotāja publicētajiem datiem." })}</caption>
        <thead className="bg-accent text-accent-foreground"><tr>
          <th scope="col" className="p-3">{tr({ et: "Näitaja", en: "Property", ru: "Показатель" , lv: "Raksturlielums" })}</th>
          {classes.map((c) => <th key={c.name} scope="col" className="p-3">{c.name}</th>)}
          <th scope="col" className="p-3">{tr({ et: "Standard", en: "Standard", ru: "Стандарт" , lv: "Standarts" })}</th>
        </tr></thead>
        <tbody>{rows.map(([k, label]) => <tr key={k} className="border-t border-border align-top">
          <th scope="row" className="p-3 font-normal text-muted-foreground">{tr(label)}</th>
          {classes.map((c) => <td key={c.name} className="p-3">{cell(c.rows[k])}</td>)}
          <td className="p-3 text-sm">{classes.map((c) => c.rows[k]?.standard).find(Boolean) ?? ""}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <ul className="mt-4 space-y-1 text-sm text-muted-foreground">
      {lambdaUNote && <li>{tr({ et: `λU väärtused kehtivad ${lambdaUNote} paksustele plaatidele.`, en: `λU values apply to ${lambdaUNote} thick boards.`, ru: `Значения λU указаны для плит толщиной ${lambdaUNote.replace("mm", "мм")}.` , lv: `λU vērtības attiecas uz ${lambdaUNote} biezām plāksnēm.` })}</li>}
      {hasNpd && <li>{tr({ et: "NPD — näitajat pole määratud.", en: "NPD — no performance determined.", ru: "NPD — показатель не определён." , lv: "NPD — ekspluatācijas īpašība nav noteikta." })}</li>}
      <li>{tr({ et: "Projekteerimisel kasuta tootja kehtivat toimivusdeklaratsiooni; paksuse saadavuse kinnitab müügimeeskond.", en: "For design work use the maker's current declaration of performance; our sales team confirms which thicknesses are available.", ru: "При проектировании используйте действующую декларацию характеристик производителя; наличие толщин подтверждает отдел продаж." , lv: "Projektēšanā izmantojiet ražotāja aktuālo ekspluatācijas īpašību deklarāciju; pieejamos biezumus apstiprina mūsu pārdošanas komanda." })}</li>
    </ul>
  </div></section>;
}

/** One Finnfoam XPS board page; the language comes from the address. */
export function FinnfoamProductView({ p }: { p: XpsProduct }) {
  const tr = useTr();
  const { lang } = useT();
  const loc = lang === "et" ? { edge: p.edge, use: p.use } : finnfoamXpsI18n[p.slug]?.[lang === "fi" ? "en" : lang] ?? { edge: p.edge, use: p.use };
  const seeSheet = tr({ et: "Vt tootelehte", en: "See data sheet", ru: "См. технический лист" , lv: "Skatīt tehnisko datu lapu" });
  const fix = (v: string) => v.replace("Vt tootelehte", seeSheet).replace("kasulik", tr({ et: "kasulik", en: "effective", ru: "полезный" , lv: "lietderīgais" })).replace("sõltub klassist", tr({ et: "sõltub klassist", en: "depends on class", ru: "зависит от класса" , lv: "atkarīgs no klases" }));
  const specs: [string, string][] = [
    [tr({ et: "Serv", en: "Edge", ru: "Кромка" , lv: "Mala" }), loc.edge],
    [tr({ et: "Klassid", en: "Classes", ru: "Классы" , lv: "Klases" }), p.variants.join(", ")],
    [tr({ et: "Mõõdud", en: "Size", ru: "Размеры" , lv: "Izmēri" }), fix(p.dimensions) + (p.dimensions.startsWith("Vt") ? "" : " mm")],
    [tr({ et: "Paksused", en: "Thicknesses", ru: "Толщины" , lv: "Biezumi" }), fix(p.thicknesses)],
    [tr({ et: "λ deklareeritud", en: "Declared λ", ru: "Заявленная λ" , lv: "Deklarētā λ" }), p.lambdaDeclared ? `${p.lambdaDeclared} W/(m·K)` : seeSheet],
    [tr({ et: "Survetugevus", en: "Compressive strength", ru: "Прочность на сжатие" , lv: "Spiedes stiprība" }), p.compressionKPa ? `${p.compressionKPa} kPa` : tr({ et: "Sõltub klassist, vt tootelehte", en: "Depends on class, see data sheet", ru: "Зависит от класса, см. технический лист" , lv: "Atkarīgs no klases, skatīt tehnisko datu lapu" })],
  ];
  const many = p.variants.length > 1;
  const intro = [
    tr({ et: `${p.name} on Soome Finnfoam Oy pressitud polüstüreenist (XPS) soojustusplaat. Suletud pooridega plaat imab vett väga vähe ja talub suurt survet, seetõttu sobib see kohtadesse, kus tavaline soojustus läheks märjaks või muljuks.`,
      en: `${p.name} is an extruded polystyrene (XPS) insulation board from Finnish Finnfoam Oy. The closed-cell board absorbs very little water and takes heavy loads, so it suits places where ordinary insulation would get wet or crushed.`,
      ru: `${p.name} — теплоизоляционная плита из экструдированного пенополистирола (XPS) финской компании Finnfoam Oy. Закрытоячеистая плита почти не впитывает воду и выдерживает большие нагрузки, поэтому подходит туда, где обычный утеплитель намок бы или смялся.` , lv: `${p.name} ir Somijas uzņēmuma Finnfoam Oy ekstrudētā putupolistirola (XPS) siltumizolācijas plāksne. Plāksne ar slēgtu šūnu struktūru uzsūc ļoti maz ūdens un iztur lielas slodzes, tāpēc tā ir piemērota vietām, kur parasta siltumizolācija samirktu vai tiktu saspiesta.` }),
    tr({ et: `Kasutuskohad: ${loc.use.toLowerCase()}. ${many ? `Valikus on klassid ${p.variants.join(", ")} — mida suurem number, seda suurem survetugevus.` : `Klass: ${p.variants[0]}.`}`,
      en: `Where to use: ${loc.use.toLowerCase()}. ${many ? `Classes ${p.variants.join(", ")} are available — the higher the number, the higher the compressive strength.` : `Class: ${p.variants[0]}.`}`,
      ru: `Применение: ${loc.use.toLowerCase()}. ${many ? `Доступны классы ${p.variants.join(", ")} — чем больше число, тем выше прочность на сжатие.` : `Класс: ${p.variants[0]}.`}` , lv: `Pielietojums: ${loc.use.toLowerCase()}. ${many ? `Pieejamās klases: ${p.variants.join(", ")} — jo lielāks skaitlis, jo lielāka spiedes stiprība.` : `Klase: ${p.variants[0]}.`}` }),
  ];
  const sourcedIntro = p.slug === "l-plokk-lbs-plaatvundamendile" ? productIntro("l-plokk-lbs", lang) : null;
  const dops = (finnfoamXpsSpecs[p.slug] ?? []).filter((c) => c.dopUrl).map((c) => ({
    label: tr({ et: `Toimivusdeklaratsioon ${c.name} · PDF`, en: `Declaration of performance ${c.name} · PDF (Estonian)`, ru: `Декларация характеристик ${c.name} · PDF (на эстонском)` , lv: `Ekspluatācijas īpašību deklarācija ${c.name} · PDF (igauņu valodā)` }),
    url: c.dopUrl as string,
  }));
  return <BrandProductPage p={{ brand: "Finnfoam", backTo: "/tooted/finnfoam", name: p.name, tagline: loc.use, heroImage: "/images/hero/finnfoam-vundament.jpg",
    intro: sourcedIntro ? [sourcedIntro] : intro, specs, suits: loc.use.split(",").map((s) => s.trim()).filter(Boolean).map((s) => s.charAt(0).toUpperCase() + s.slice(1)),
    certs: [tr({ et: "CE-märgis (EN 13164)", en: "CE marking (EN 13164)", ru: "Маркировка CE (EN 13164)" , lv: "CE marķējums (EN 13164)" })],
    docs: [{ label: tr({ et: "Tooteleht finnfoam.ee", en: "Product page finnfoam.ee", ru: "Страница товара finnfoam.ee" , lv: "Produkta lapa finnfoam.ee" }), url: p.sourceUrl }, ...dops],
    photos: [{ src: "/images/kasulikku/finnfoam-xps-plaadid.jpg", alt: tr({ et: "Finnfoam XPS soojustusplaatide pakk", en: "A pack of Finnfoam XPS insulation boards", ru: "Пачка плит Finnfoam XPS" , lv: "Finnfoam XPS siltumizolācijas plākšņu iepakojums" }) }, { src: "/images/kasulikku/finnfoam-tooteperekond.jpg", alt: tr({ et: "Finnfoami tooteperekond", en: "The Finnfoam product family", ru: "Линейка продукции Finnfoam" , lv: "Finnfoam produktu saime" }) }],
    sourceUrl: p.sourceUrl, contact: { name: "Ferenc", phone: "+372 510 0494" }, guide: "mis-on-finnfoam", related: [{ label: tr({ et: "Kõik Finnfoam andmed", en: "All Finnfoam data", ru: "Все данные Finnfoam" , lv: "Visi Finnfoam dati" }), href: "/andmed/finnfoam" }],
    extra: <>{p.slug === "l-plokk-lbs-plaatvundamendile" && <div className="container-editorial pb-10"><PlaatvundamentImages /></div>}<XpsClassTable slug={p.slug} /></> }} />;
}
