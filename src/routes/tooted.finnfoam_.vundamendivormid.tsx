import { seoMeta } from "@/lib/lang-path";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { PageHero, heroButton } from "@/components/PageHero";
import { EtOnlyNotice } from "@/components/EtOnlyNotice";
import { FinnfoamSubnav } from "@/components/FinnfoamSections";
const objektil = { url: "/assets/vundamendivormid/eko-vorm-objektil.png" } as const;
const kokkupanek = { url: "/assets/vundamendivormid/eko-vorm-kokkupanek.png" } as const;
const vorm70 = { url: "/assets/vundamendivormid/vundamendivorm-70mm.png" } as const;
const eko3d = { url: "/assets/vundamendivormid/eko-vorm-3d.jpg" } as const;
const valuvormid = { url: "/assets/vundamendivormid/valuvormid.jpg" } as const;
const postivorm = { url: "/assets/vundamendivormid/postivorm.png" } as const;
const post1000wide = { url: "/assets/vundamendivormid/postivorm-1000-vaiapead.jpg" } as const;
const post1000 = { url: "/assets/vundamendivormid/postivorm-1000.jpg" } as const;
export const Route = createFileRoute("/tooted/finnfoam_/vundamendivormid")({
  head: ({ match }) => ({ meta: [
    ...seoMeta(match.context.lang, { et: ["Finnfoam vundamendi- ja postivormid — Estplast", "Finnfoami XPS-st EKO vundamendivorm, vundamendivorm 460×580 mm ja postivormid 500×500 ning 1000×1000 mm: paigaldusjuhend, toestus ja betoonivalu."], en: ["Finnfoam foundation and pillar forms — Estplast", "Finnfoam XPS foundation and pillar forms with installation steps (Estonian)."], ru: ["Фундаментные и столбчатые формы Finnfoam — Estplast", "Формы Finnfoam из XPS для фундамента и столбов, инструкция (на эстонском)."], lv: ["Finnfoam pamatu un stabu veidnes — Estplast", "Finnfoam XPS pamatu un stabu veidnes ar montāžas instrukciju (igauņu valodā)."] }),
    { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Page,
});

function Fig({ src, cap, className = "" }: { src: string; cap?: string; className?: string }) {
  return <figure className={className}><img src={src} alt={cap ?? ""} loading="lazy" className="w-full rounded-sm border-2 border-border bg-white object-contain" />{cap && <figcaption className="mt-2 text-sm text-muted-foreground">{cap}</figcaption>}</figure>;
}
const H2 = ({ id, children }: { id: string; children: React.ReactNode }) => <h2 id={id} className="mt-12 scroll-mt-24 font-display text-3xl uppercase">{children}</h2>;
const H3 = ({ children }: { children: React.ReactNode }) => <h3 className="mt-8 font-display text-xl uppercase">{children}</h3>;
const P = ({ children }: { children: React.ReactNode }) => <p className="mt-3 text-base leading-relaxed">{children}</p>;
const Steps = ({ items }: { items: string[] }) => <ol className="mt-4 list-decimal space-y-2 pl-6 text-base leading-relaxed">{items.map((t) => <li key={t}>{t}</li>)}</ol>;
const Video = ({ id, title }: { id: string; title: string }) => <div className="mt-6 aspect-video overflow-hidden rounded-sm border-2 border-border"><iframe src={`https://www.youtube-nocookie.com/embed/${id}`} title={title} loading="lazy" allowFullScreen className="h-full w-full" /></div>;

function Page() {
  const toc = [["vundamendivorm", "Vundamendivormid"], ["eko", "EKO vundamendivorm 200×600/400 mm"], ["vorm-460", "Vundamendivorm 460×580 mm"], ["postivorm", "Postivormid"]];
  return <SiteLayout>
    <PageHero variant="plain" size="compact" eyebrow="Finnfoam · XPS" title="Vundamendi- ja postivormid"
      lede="Vundamendi valamine Finnfoamiga on lihtne ja kiire: vorm jääb paika soojustuseks ega vaja pärast valu lahtivõtmist."
      actions={<><Link to="/kontakt" className={heroButton("plain", "primary")}>Küsi pakkumist</Link><a href="https://finnfoam.ee/kasutusvoimalused/alusporand/vundamendi-ja-postivormid/" target="_blank" rel="noopener noreferrer" className={heroButton("plain", "secondary")}>finnfoam.ee ↗</a></>} />
    <FinnfoamSubnav current="xps" />
    <article className="container-editorial max-w-3xl py-10 md:py-14">
      <EtOnlyNotice />
      <nav aria-label="Sisukord" className="rounded-sm border-2 border-border bg-muted/40 p-5"><p className="font-bold uppercase">Sisukord</p>
        <ol className="mt-2 list-decimal pl-5">{toc.map(([id, t]) => <li key={id}><a href={`#${id}`} onClick={(e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); history.replaceState(null, "", `#${id}`); }} className="underline-offset-2 hover:underline">{t}</a></li>)}</ol>
      </nav>

      <H2 id="vundamendivorm">Vundamendivormid</H2>
      <P>Vastavalt SKOL / hEN Helpdesk tootekirjelduse juhendile tuleb vundamendi alla paigaldada isolatsioon, mida on testitud roomedeformatsiooni suhtes 50 aasta jooksul. FINNFOAMi on sel viisil testitud ja see talub vundamendi all pidevat pikaajalist koormust. Hästi ehitades paigaldatakse vundamendi alla alati külmatõke, mis tõkestab seal tekkiva külmasilla.</P>
      <Fig className="mt-6" src={objektil.url} cap="Finnfoami vundamendivormid objektil enne betoonivalu." />
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Fig src={vorm70.url} cap="600×200 mm ja 460×580 mm (külmatõkke paksus 70 mm)." />
        <Fig src={eko3d.url} cap="Finnfoami EKO vundamendivorm säästab betooni." />
      </div>
      <Fig className="mt-6" src={valuvormid.url} cap="Finnfoami vundamendivormiga valuvormid." />

      <H2 id="eko">Paigaldusjuhend</H2>
      <H3>EKO vundamendivorm 200×600/400 mm</H3>
      <Fig className="mt-4" src={kokkupanek.url} cap="Põhjaosad, seinaosade paigaldamine soontesse ja valmis vorm." />
      <Steps items={[
        "Eraldage plaadi põhja- ja seinaosad teineteisest lõikejoone kohalt.",
        "Asetage kaks põhjaosa kõrvuti, nii et sooned jäävad seinte kinnitamiseks külgedele. Kinnitage põhjaplaadid teineteise külge klambritega.",
        "Paigaldage seinaosad alusplaatide soontesse. Seadke vuugid nii, et põhja- ja seinaplaatide ristvuugid ei oleks kohakuti.",
        "Nurkade paigaldamine: lõigake nurga põhjaplaadid vajaliku nurga all ja kinnitage need klambritega üksteise külge.",
        "Joonistage seinaplaatide nurgad tapina, kasutades ühendatavat seinaplaati šabloonina. Lõigake ja paigaldage seinaplaadid põhjaplaadi soontesse. Sama põhimõte kehtib nurga välis- ja siseseinte kohta.",
        "Sarrus ja betoonivalu: EKO vundamendivormi tugevdamine toimub vastavalt konstruktori projektile. Paigaldage piisav arv sarrusevardaid peavarraste alla. Pikivardad ühendatakse üksteisega põikivarraste abil.",
        "Betooniga täitmisel tuleb valuvormile mõjuvat valurõhku minimeerida. Seinad taluvad normaalset valurõhku ilma eraldi toestuseta; toestus on siiski soovitatav näiteks pinnasega täitmisel. Ettevaatust on vaja ka värske betooni tihendamisel vibraatoriga.",
        "Betoonpinna silumine, ankursarruse paigaldamine ja betooni järelhooldus tehakse vastavalt objekti peaprojekteerija ja konstruktori projektile.",
      ]} />
      <Video id="zhkCPFfTmDI" title="Finnfoam EKO vundamendivormi paigaldus" />

      <H3>Vundamendivorm 460×580 mm</H3>
      <span id="vorm-460" className="block scroll-mt-24" />
      <Steps items={[
        "Paigaldage vundamendivormid nii, et vertikaalsed seinad seovad kaks põhjaplaati alati kokku.",
        "Vundamendivorm tugevdatakse vastavalt objekti projektile.",
        "Valmistage vormile välised 50×100 mm puittoed. Kui valukõrgus on kuni 400 mm, piisab ühest horisontaalsest 50×100 mm puitdetailist umbes 200 mm kõrgusel. Valukõrgusel 400–600 mm paigaldatakse 2 horisontaalset tuge – vormi keskele ja ülaserva. Kaks 50×100 mm vertikaaltuge paigaldatakse vähemalt meetriste vahedega.",
        "Kahe vertikaalse tugipuu vahelt surutakse teraslatt soojustuse keskelt läbi vastaskülje vertikaalsoojustuse ja kahe vastaspoolse 50×100 mm puitdetaili. Teraslati otsad kinnitatakse vormi klambritega. Nii on kõrge vundamendivorm turvaliselt toestatud.",
        "Betoonivalu tehakse tavapäraselt.",
      ]} />

      <H2 id="postivorm">Postivormid</H2>
      <Fig className="mt-4" src={postivorm.url} cap="FINNFOAM postivorm kiirendab ehitust: vorm valmib kiiresti ja pärast betoonivalu pole midagi vaja lahti võtta." />
      <H3>Postivorm 500×500×285 mm</H3>
      <P>FINNFOAM postivorm on mõeldud eelkõige postvundamentide isoleerimiseks. Külmade tarindite, näiteks terrasside ja postipõhiste ehitiste alla tuleb külmaisolatsioon paigaldada kogu tarindi ulatuses ja sellest piisavalt kaugele, et külm ei pääseks äärealade tarindite alla. Postivorm koosneb spetsiaalse kujuga 50 mm paksusest F-300 tugevusklassiga Finnfoami XPS-isolatsioonist. Vormi püstseinad surutakse alusplaadi soontesse, mis loob tugeva postiraketise. Sisemõõtmed on 500×500×285 mm. Kui valukõrgus on kuni 200 mm, tugevdatakse postivormid FINNFOAM sidumisteibiga; suuremate valukõrguste puhul tehakse vormidele välistoestus.</P>
      <H3>Postivorm 1000×1000×500 mm</H3>
      <Fig className="mt-4" src={post1000wide.url} cap="Vaiapeade valu õnnestub kiirelt FINNFOAM 1000×1000 postivormidega." />
      <P>Postivorm sisemõõtmega 1000×1000×500 mm on mõeldud suurehitistele. Pärast valamist pole midagi lahti võtta ning FINNFOAM F-400 soojustusmaterjalist vorm sobib ka talviseks ehitamiseks. Isolatsiooni paksus on 100 mm, nii et vorm talub valurõhku ainult ülemise otsa toel.</P>
      <Fig className="mx-auto mt-6 max-w-sm" src={post1000.url} cap="Suur FINNFOAM postivorm 1000×1000×500 mm." />
      <H3>Tootevideod</H3>
      <div className="grid gap-4 sm:grid-cols-2"><Video id="_XioiKJDGEM" title="Finnfoam postivorm" /><Video id="YFM1pgIbLBY" title="Finnfoam postivorm 1000×1000" /></div>
      <p className="mt-10 text-sm text-muted-foreground">Tekst ja pildid: <a href="https://finnfoam.ee/kasutusvoimalused/alusporand/vundamendi-ja-postivormid/" target="_blank" rel="noopener noreferrer" className="underline">finnfoam.ee</a>.</p>
    </article>
  </SiteLayout>;
}
