import { seoMeta } from "@/lib/lang-path";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { PageHero, heroButton } from "@/components/PageHero";
import { EtOnlyNotice } from "@/components/EtOnlyNotice";
import { FinnfoamSubnav } from "@/components/FinnfoamSections";
const pdf = { url: "/assets/pir/ff-pir-paigaldusjuhend.pdf" } as const;
const sirge = { url: "/assets/pir/sirge-ja-poolsulund.jpg" } as const;
const redelid = { url: "/assets/pir/redelid.jpg" } as const;
const avavuuk = { url: "/assets/pir/avavuuk.jpg" } as const;
const vuugid = { url: "/assets/pir/vuugid.jpg" } as const;
const sandwichJamb = { url: "/assets/pir/sandwich-abilengid.jpg" } as const;
const oones = { url: "/assets/pir/oonessein-paigaldus.jpg" } as const;
const innerJamb = { url: "/assets/pir/sisekoorik-abilengid.jpg" } as const;
const corner = { url: "/assets/pir/fr-nurk.jpg" } as const;
const passVent = { url: "/assets/pir/labiviik-tuulutus.jpg" } as const;
const passSandwich = { url: "/assets/pir/labiviik-sandwich.jpg" } as const;
export const Route = createFileRoute("/tooted/finnfoam_/pir_/paigaldusjuhend")({
  head: ({ match }) => ({ meta: [
    ...seoMeta(match.context.lang, { et: ["FF-PIR betoonelementide paigaldusjuhend — Estplast", "FF-PIR plaatide paigaldus sandwich- ja õõnesseina elementidesse: lõikamine, ladustamine, vuugid, abilengid, nurgad, läbiviigud ja U-väärtused."], en: ["FF-PIR installation guide for concrete elements — Estplast", "Installing FF-PIR boards in sandwich and cavity-wall elements (in Estonian)."], ru: ["Инструкция по монтажу FF-PIR в бетонных элементах — Estplast", "Монтаж плит FF-PIR в сэндвич-элементы и элементы с полостью (на эстонском)."], lv: ["FF-PIR montāžas instrukcija betona elementiem — Estplast", "FF-PIR plātņu montāža sendvičelementos (igauņu valodā)."] }),
    { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Guide,
});

function Fig({ src, cap }: { src: string; cap: string }) {
  return <figure className="my-6"><img src={src} alt={cap} loading="lazy" className="w-full rounded-sm border-2 border-border bg-white object-contain" /><figcaption className="mt-2 text-sm text-muted-foreground">{cap}</figcaption></figure>;
}
const H2 = ({ id, children }: { id: string; children: React.ReactNode }) => <h2 id={id} className="mt-12 scroll-mt-24 font-display text-3xl uppercase">{children}</h2>;
const H3 = ({ children }: { children: React.ReactNode }) => <h3 className="mt-8 font-display text-xl uppercase">{children}</h3>;
const P = ({ children }: { children: React.ReactNode }) => <p className="mt-3 text-base leading-relaxed">{children}</p>;

const U_ROWS: [string, string, string][] = [
  ["Sandwich-betoonkonstruktsioon · FF-PIR PL, λD 0,022", "0,10 / 0,14 / 0,17", "210 / 150 / 120"],
  ["Tuulutusega fassaad · FF-PIR FR tuletõkkelaminaat, λD 0,025", "0,10 / 0,14 / 0,17", "240 / 180 / 150"],
  ["Tuulutusega fassaad · FF-PIR PL + tuletõkkevill 30 mm (λU 0,036)", "0,10 / 0,14 / 0,17", "190 / 130 / 100"],
  ["Tuulutusega fassaad · FF-PIR ALL/ALK alumiiniumlaminaat, λD 0,022*", "0,10 / 0,14 / 0,17", "210 / 150 / 130"],
];

function Guide() {
  const toc = [["uldist", "Üldist"], ["sandwich", "Sandwich-element"], ["oonessein", "Õõnesseina elemendid ja tuulutusega fassaadid"], ["labiviigud", "Läbiviigud välisseinas"]];
  return <SiteLayout>
    <PageHero variant="plain" size="compact" eyebrow="Finnfoam · FF-PIR" title="FF-PIR betoonelementide paigaldusjuhend"
      lede="Soojustuse paigaldus sandwich- ja õõnesseina elementidesse ning tuulutusega fassaadidele."
      actions={<a href={pdf.url} target="_blank" rel="noopener noreferrer" className={heroButton("plain", "primary")}>Juhend PDF ↗</a>} />
    <FinnfoamSubnav current="pir" />
    <article className="container-editorial max-w-3xl py-10 md:py-14">
      <EtOnlyNotice />
      <nav aria-label="Sisukord" className="rounded-sm border-2 border-border bg-muted/40 p-5"><p className="font-bold uppercase">Sisukord</p>
        <ol className="mt-2 list-decimal pl-5">{toc.map(([id, t]) => <li key={id}><a href={`#${id}`} onClick={(e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); history.replaceState(null, "", `#${id}`); }} className="underline">{t}</a></li>)}</ol>
      </nav>

      <H2 id="uldist">Üldist</H2>
      <P>FF-PIR soojustusplaadid sobivad energiatõhusaks soojustuseks madala energiakuluga, passiiv- ja nullenergiahoonetes. Õhukesed ja tihedad konstruktsioonid suurendavad elamispinda. FF-PIR on registreeritud Rootsi ehitustoodete hindamissüsteemides BVD, BASTA, Sunda Hus, BREEAM ja LEED ning heaks kiidetud Põhjamaade keskkonnamärgisega „Luik“ ehitistes.</P>
      <H3>Tuletundlikkusklass</H3>
      <P>FF-PIR soojustusplaate on vastavalt SP105 tuleohutussertifikaadile katsetatud mitmes konstruktsioonis: mittesüttivate fassaadiplaatidega tuulutusega fassaadidel, tellisfassaadidel ja puitfassaadidel.</P>
      <H3>Soojustehnilised omadused</H3>
      <P>FF-PIR on turu üks energiatõhusamaid soojustusmaterjale, soojusjuhtivus λD 0,022 W/(m·K).</P>
      <H3>Kaitsmine paigaldusetapis</H3>
      <P>FF-PIR soojustusplaatidega betoonelemente ei ole vaja kaitsta, kui need paigaldatakse vahetult pärast tarnimist või lühiajalist ladustamist. Paigaldustööde pauside ajal kaetakse plaadid presendiga.</P>
      <H3>Töötlemine</H3>
      <P>FF-PIR plaate võib töödelda vuugisae või noaga. Õhukesi plaate saab lõigata sisselõike ja murdmise teel, paksemaid vuugisaega. Betoonelementide tehases kasutatakse tavaliselt lint- või ketassaagi – nii saab täpsete mõõtudega plaadid, mida on lihtne vormi sobitada. Paksu FF-PIR-i lõikamiseks sobib näiteks Festool ISC 240.</P>
      <H3>Ladustamine</H3>
      <P>Plaadid on pakendatud PE-kilesse ja tarnitakse kaubaalustel, mille jalad on plaadiribadest. Pakendeid võib lühikest aega õues hoida, kuid need ei ole veekindlad; pikemal hoiustamisel kaitse niiskuse ja UV-kiirguse eest. Üle 100 mm paksused plaadid on saadaval XL-alustel veekindla plastkattega, ilma eraldi pakendita.</P>
      <H3>Taaskasutamine</H3>
      <P>Finnfoam võtab FF-PIR jäätmeid vastu ja kasutab need uuesti; kogumist lihtsustab FF-PIR ringlussevõtukott. Kottide transpordi Leedu tehasesse tasub klient.</P>
      <H3>U-väärtused betoonkonstruktsioonides</H3>
      <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[32rem] border-collapse text-left text-sm">
        <caption className="mb-2 text-left text-sm text-muted-foreground">U-väärtus W/(m²K) ja vastav soojustuse paksus mm</caption>
        <thead><tr className="border-b-2 border-border"><th className="py-2 pr-3">Konstruktsioon</th><th className="py-2 pr-3">U, W/(m²K)</th><th className="py-2">Paksus, mm</th></tr></thead>
        <tbody>{U_ROWS.map((r) => <tr key={r[0]} className="border-b border-border"><td className="py-2 pr-3">{r[0]}</td><td className="py-2 pr-3">{r[1]}</td><td className="py-2">{r[2]}</td></tr>)}</tbody>
      </table></div>
      <p className="mt-2 text-sm text-muted-foreground">* Eksperdihinnang; kehtib kuni 28 m kõrgustele hoonetele.</p>

      <H2 id="sandwich">Sandwich-element</H2>
      <H3>Soojustuse paigaldamine</H3>
      <P>Sandwich-elementides kasutatakse plastlaminaadiga FF-PIR PL plaati. Soojustus paigaldatakse vormi sisemise kesta vastu.</P>
      <H3>Naelad</H3>
      <P>Naelad lüüakse läbi FF-PIR plaatide betooni. Plaate võib paigaldada horisontaalselt või vertikaalselt.</P>
      <ol className="mt-3 list-decimal pl-5 text-base leading-relaxed"><li>Sirge servaga FF-PIR puhul jäetakse 10–20 mm vahe PU-vahu jaoks; plaatide ühenduskohad suletakse elastse PU-vahuga.</li><li>Poolsulundiga plaatide vuuke ei ole vaja tihendada, kui sulundid lähevad hästi kokku ja moodustavad tiheda vuugi. Vastasel juhul kasuta PU-vahtu.</li></ol>
      <Fig src={sirge.url} cap="Sirge servaga ja poolsulundiga FF-PIR plaatide vuugid" />
      <H3>Redelid</H3>
      <P>Redelite puhul kasutatakse sirge servaga plaati. Plaatide vahele jäetakse ruum redeli jaoks ja vuuk tihendatakse PU-vahuga. Teine võimalus: paigalda plaat, siis redel ning lase järgmise plaadi servale PU-vahtu ja suru see paika.</P>
      <Fig src={redelid.url} cap="Redeli paigaldus plaatide vahele" />
      <P>Avavuugis paigaldatakse diagonaalsilmused ühtlaste vahedega nii, et 600 mm isolatsioon mahuks vahele ja vuugile jääks 10–20 mm vahuruum. Vuuk täidetakse elastse PU-vahuga (nt Illbruck FM330).</P>
      <Fig src={avavuuk.url} cap="Diagonaalsilmused avavuugis" />
      <H3>Vuugid</H3>
      <P>Kuni 20 mm laiune vuuk täidetakse tavalise elastse PU-vuugivahuga (nt Illbruck FM330). Üle 20 mm laiune vuuk täidetakse tulekindla PU-vuugivahuga (EN 13501-2). Kui vuuk täidetakse mitmes kihis, peab tulekindel olema ainult välimine kiht.</P>
      <Fig src={vuugid.url} cap="Vuugid ≤ 20 mm ja ≥ 20 mm" />
      <H3>Isolatsiooni ja puitabilengi ühendus</H3>
      <P>Ukse- ja aknaavade ≥ 30 mm puitabilengid ühendatakse FF-PIR isolatsiooniga elastse professionaalse uretaanvahuga (nt Illbruck FM330). Ühenduste tüübid ja tihendamise määrab ehitusprojekteerija objekti tingimuste järgi. Tuletehniliste ühenduste põhimõtted on VTT sertifikaadis EUFI29-21004482-C.</P>
      <Fig src={sandwichJamb.url} cap="Puitabilengi ühendus sandwich-elemendis" />

      <H2 id="oonessein">Õõnesseina elemendid ja tuulutusega fassaadid</H2>
      <H3>Soojustuse paigaldamine</H3>
      <P>Õõnesseina elementidele paigalda FF-PIR plaat papivärvi poolega vastu betooni ja alumiiniumlaminaadiga tuulutusõõne poole. Vuukide põhimõte on sama mis sandwich-elemendil: sirge serva puhul 10–20 mm vahuvuuk, tihedalt kokkuminevad poolsulundid ei vaja vahtu.</P>
      <Fig src={oones.url} cap="Plaatide paigaldus ja vuukide täitmine vahuga" />
      <H3>Sidelatid ja talad</H3>
      <P>Tuulutusega fassaadide talad soovitame paigaldada betoonelementi tehases, sest märga betooni on neid lihtsam paigutada kui kõvastunud betooni. Talad pannakse paika ja nende suurus valitakse projekteerija juhiste järgi. Sidelatid lükatakse läbi FF-PIR plaatide märga betooni tarnija juhiste kohaselt.</P>
      <H3>Isolatsiooni ja puitabilengi ühendus sisekoorikelemendis</H3>
      <P>Ukse- ja aknaavade ≥ 30 mm puitabilengid ühendatakse FF-PIR FR isolatsiooniga elastse uretaanvahuga (nt Illbruck FM330), kui vuuk on kuni 20 mm. Laiem vuuk täidetakse tulekindla vahuga (EN 13501-2); kahekihilise tihendamise korral piisab tulekindlast välimisest kihist. Ühenduste tüübid määrab ehitusprojekteerija; põhimõtted on VTT sertifikaadis EUFI29-21004482-C.</P>
      <Fig src={innerJamb.url} cap="Puitabilengi ühendus sisekoorikelemendis" />
      <H3>FF-PIR FR nurgaühendus tuulutatavas konstruktsioonis</H3>
      <P>Välisnurk kaitstakse FF-PIR FR laminaatribaga, mis liimitakse üle nurga liimvahu või õhukese PU-vahu kihiga. Riba servad kinnitatakse all oleva FF-PIR FR plaadi vahusüdamikku tsingitud harvkeermega kruvide või tsingitud naeltega 2,8 × 75 mm, samm 400 mm, seibiga pea all. Kruvi või nael kinnitatakse pisut allapoole kaldu.</P>
      <Fig src={corner.url} cap="Välisnurga kaitse FR laminaatribaga" />

      <H2 id="labiviigud">Läbiviigud välisseinas</H2>
      <P>Joonised näitavad ventilatsioonitoru läbiviigu põhimõtet tuulutusega fassaadil ja sandwich-elemendis.</P>
      <Fig src={passVent.url} cap="Joonis 4. Läbiviik tuulutatavas fassaadikonstruktsioonis" />
      <Fig src={passSandwich.url} cap="Joonis 5. Läbiviik sandwich-konstruktsioonis" />

      <div className="mt-12 flex flex-wrap gap-3">
        <Link to="/tooted/finnfoam/pir" className={heroButton("plain", "secondary")}>← FF-PIR tooted</Link>
        <Link to="/kontakt" className={heroButton("plain", "primary")}>Küsi pakkumist</Link>
      </div>
    </article>
  </SiteLayout>;
}
