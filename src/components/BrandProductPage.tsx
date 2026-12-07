import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Calculator, Download, ArrowUpRight, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteLayout } from "@/components/SiteLayout";
import { PageHero, heroButton } from "@/components/PageHero";
import { useTr } from "@/lib/i18n";
import { FinnfoamSubnav } from "@/components/FinnfoamSections";

export type BrandProductView = {
  brand: "Warmotech" | "Finnfoam"; backTo: "/warmotech" | "/tooted/finnfoam"; name: string; tagline: string;
  heroImage: string; intro: string[]; specs: [string, string][]; suits: string[]; certs: string[];
  docs: { label: string; url: string }[]; photos: { src: string; alt: string }[]; sourceUrl: string;
  contact: { name: string; phone: string }; guide: string; related: { label: string; href: string }[];
  /** Manufacturer documents re-typeset as readable, indexable pages under /kasulikku. */
  webDocs?: { slug: string; label: string }[];
  /** Optional full-width block after the overview, e.g. a per-class technical table. */
  extra?: ReactNode;
};

export function BrandProductPage({ p }: { p: BrandProductView }) {
  const tr = useTr();
  return <SiteLayout>
    <PageHero variant="photo" size="compact"
      eyebrow={`${p.brand} · ${tr({ et: "Estplasti müügivalik", en: "sold by Estplast", ru: "продаёт Estplast" , lv: "Estplast piedāvājumā" })}`} title={p.name} lede={p.tagline}
      image={{ src: p.heroImage, alt: "" }}
      actions={<><a href={`tel:${p.contact.phone.replace(/\s/g, "")}`} className={heroButton("photo")}>☎ {p.contact.name} · {p.contact.phone}</a>
        <Link to="/kontakt" className={heroButton("photo", "secondary")}>{tr({ et: "Küsi pakkumist", en: "Request a quote", ru: "Запросить предложение" , lv: "Pieprasīt cenu" })}</Link>
        {p.brand === "Warmotech" ? <Button asChild variant="outline" className="h-auto min-h-14 whitespace-normal border-band-foreground/50 bg-band/70 py-3 text-band-foreground hover:bg-band hover:text-band-foreground"><Link to="/warmotech/optimaator"><Calculator />{tr({ et: "Ava lõike- ja tellimuse optimaator", en: "Open cutting and order optimator", ru: "Открыть оптиматор раскроя и заказа", lv: "Atvērt griešanas un pasūtījuma optimatoru" })}</Link></Button>
          : <Button asChild variant="outline" className="h-auto min-h-14 whitespace-normal border-band-foreground/50 bg-band/70 py-3 text-band-foreground hover:bg-band hover:text-band-foreground"><Link to="/kasulikku/$slug" params={{ slug: "eps-ja-xps-koormus-ja-soojustusnaitajad" }}><FileText />{tr({ et: "Võrdle EPS-i ja XPS-i", en: "Compare EPS and XPS", ru: "Сравнить EPS и XPS", lv: "Salīdzināt EPS un XPS" })}</Link></Button>}
      </>}
    />
    {p.brand === "Finnfoam" && <FinnfoamSubnav current="xps" />}
    <section><div className="container-editorial grid gap-10 py-10 md:grid-cols-2 md:py-16">
      <div className="min-w-0 space-y-4 text-lg">{p.intro.map((t) => <p key={t}>{t}</p>)}
        <h2 className="pt-4 font-display text-2xl uppercase">{tr({ et: "Kellele sobib", en: "Who it suits", ru: "Кому подходит" , lv: "Kam piemērots" })}</h2>
        <ul className="list-disc space-y-1 pl-6">{p.suits.map((s) => <li key={s}>{s}</li>)}</ul>
      </div>
      <div className="min-w-0"><p className="text-sm font-bold uppercase text-accent">{tr({ et: "Tehnilised andmed", en: "Technical data", ru: "Технические данные" , lv: "Tehniskie dati" })}</p>
        <dl className="mt-4 divide-y divide-border border-y border-border text-lg">{p.specs.map(([k, v]) => <div key={k} className="grid grid-cols-1 gap-1 py-4 xl:grid-cols-2"><dt className="min-w-0 break-words text-muted-foreground">{k}</dt><dd className="min-w-0 break-words font-bold">{v}</dd></div>)}</dl>
        <p className="mt-3 text-sm text-muted-foreground">{tr({ et: "Allikas:", en: "Source:", ru: "Источник:" , lv: "Avots:" })} <a className="underline" href={p.sourceUrl} target="_blank" rel="noopener noreferrer">{tr({ et: "tootja tooteleht", en: "manufacturer page", ru: "страница производителя" , lv: "ražotāja lapa" })}</a>. {tr({ et: "Projekti sobivus ja saadavus kinnitatakse müügimeeskonnaga.", en: "Suitability and availability are confirmed by our sales team.", ru: "Пригодность для проекта и наличие подтверждает отдел продаж." , lv: "Piemērotību un pieejamību apstiprina mūsu pārdošanas komanda." })}</p>
        {p.certs.length > 0 && <><h2 className="mt-8 font-display text-2xl uppercase">{tr({ et: "Sertifikaadid ja tõendus", en: "Certificates and evidence", ru: "Сертификаты и подтверждения" , lv: "Sertifikāti un apliecinājumi" })}</h2>
          <ul className="mt-3 flex flex-wrap gap-2">{p.certs.map((c) => <li key={c} className="rounded-sm border-2 border-border px-3 py-1 text-base font-semibold">✓ {c}</li>)}</ul></>}
      </div>
    </div></section>
    {p.extra}
    {p.photos.length > 0 && <section className="border-t-2 border-border"><div className="container-editorial grid gap-5 py-10 sm:grid-cols-2">
      {p.photos.map((ph) => <figure key={ph.src}><img src={ph.src} alt={ph.alt} loading="lazy" className="aspect-[4/3] w-full rounded-sm object-cover" /><figcaption className="mt-2 text-sm text-muted-foreground">{ph.alt}</figcaption></figure>)}
    </div></section>}
    <section className="border-t-2 border-border bg-muted/40 dashed-bg"><div className="container-editorial py-12">
      <h2 className="font-display text-3xl uppercase">{tr({ et: "Dokumendid ja juhendid", en: "Documents and guides", ru: "Документы и инструкции" , lv: "Dokumenti un instrukcijas" })}</h2>
      {p.webDocs && p.webDocs.length > 0 && <div className="mt-6 flex flex-wrap gap-3">
        {p.webDocs.map((d) => <Link key={d.slug} to="/kasulikku/$slug" params={{ slug: d.slug }} className="inline-flex min-h-12 items-center gap-2 rounded-sm border-2 border-accent bg-card px-4 font-semibold hover:bg-accent hover:text-accent-foreground"><FileText size={18} /> {d.label}</Link>)}
      </div>}
      <div className="mt-6 flex flex-wrap gap-3">
        {p.docs.map((d) => <a key={d.url} href={d.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-sm border-2 border-border bg-card px-4 font-semibold hover:border-accent"><Download size={18} /> {d.label}</a>)}
        <Link to="/kasulikku/$slug" params={{ slug: p.guide }} className="inline-flex min-h-12 items-center gap-2 rounded-sm border-2 border-border bg-card px-4 font-semibold hover:border-accent">{tr({ et: "Lihtne selgitus: mis on", en: "Plain explanation: what is", ru: "Простыми словами: что такое" , lv: "Vienkāršs skaidrojums: kas ir" })} {p.brand}?{tr({ et: "", en: " (in Estonian)", ru: " (на эстонском)" , lv: " (igauņu valodā)" })}</Link>
        {p.related.map((r) => <a key={r.href} href={r.href} className="inline-flex min-h-12 items-center gap-2 rounded-sm border-2 border-border bg-card px-4 font-semibold hover:border-accent">{r.label} <ArrowUpRight size={16} /></a>)}
      </div>
      <p className="mt-6 max-w-3xl text-base">{tr({ et: "Estplast, Warmotech ja Finnfoam kuuluvad samasse Finnfoam kontserni, nii et kogu soojustuse komplekti vundamendist aknasõlmeni saab ühest müügimeeskonnast.", en: "Estplast, Warmotech and Finnfoam belong to the same Finnfoam group, so you get the whole insulation set — from foundation to window joint — from one sales team.", ru: "Estplast, Warmotech и Finnfoam входят в одну группу Finnfoam, поэтому весь комплект утепления — от фундамента до оконного узла — можно получить у одной команды продаж." , lv: "Estplast, Warmotech un Finnfoam ietilpst vienā Finnfoam uzņēmumu grupā, tāpēc visu siltumizolācijas komplektu — no pamatiem līdz loga pieslēguma mezglam — varat saņemt pie vienas pārdošanas komandas." })}</p>
    </div></section>
  </SiteLayout>;
}

export function productHead(o: { title: string; description: string; url: string; image: string; brand: string }) {
  const abs = `https://estplastdemo.lovable.app${o.image}`;
  return {
    meta: [{ title: o.title }, { name: "description", content: o.description }, { property: "og:title", content: o.title }, { property: "og:description", content: o.description }, { property: "og:type", content: "product" }, { name: "twitter:card", content: "summary_large_image" }, { property: "og:image", content: abs }, { name: "twitter:image", content: abs }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@type": "Product", name: o.title.split(" — ")[0], description: o.description, image: abs, url: o.url, brand: { "@type": "Brand", name: o.brand }, offers: { "@type": "Offer", seller: { "@type": "Organization", name: "Estplast Tootmine OÜ" }, availability: "https://schema.org/InStock", priceSpecification: { "@type": "PriceSpecification", priceCurrency: "EUR" } } }) }],
  };
}
