import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { seoMeta } from "@/lib/lang-path";
import { SiteLayout } from "@/components/SiteLayout";
import { PageHero, heroButton } from "@/components/PageHero";
import { FinnfoamSubnav, PirGuidesAndDocs } from "@/components/FinnfoamSections";
import { finnfoamPir, PIR_FACING } from "@/content/finnfoam-pir";
import { finnfoamPirSpecs } from "@/content/finnfoam-pir-specs";
import { useTr, useT } from "@/lib/i18n";
import { PIR_SPEC_RU, PIR_UNIT_RU, pirValueRu } from "@/content/finnfoam-pir-spec-labels";
const pirBoard = { url: "/assets/pir/ff-pir-plaat.jpg" } as const;
export const Route = createFileRoute("/tooted/finnfoam_/pir_/$id")({
  loader: ({ params }) => { const p = finnfoamPir.find((x) => x.id === params.id); if (!p) throw notFound(); return p; },
  head: ({ loaderData: p, match }) => {
    if (!p) return { meta: [{ title: "Toode pole saadaval — Estplast" }, { name: "robots", content: "noindex" }] };
    const f = PIR_FACING[p.facing];
    return { meta: [...seoMeta(match.context.lang, {
      et: [`${p.name} — ${f.et.toLowerCase()} PIR-plaat | Estplast`, `${p.name}: λD ${p.lambdaD} W/(m·K), ${p.length} × ${p.width} mm, paksused ${p.thicknesses} mm. Tehnilised andmed ja DoP.`],
      en: [`${p.name} — ${f.en.toLowerCase()} PIR board | Estplast`, `${p.name}: λD ${p.lambdaD} W/(m·K), ${p.length} × ${p.width} mm, thicknesses ${p.thicknesses} mm. Technical data and DoP.`],
      ru: [`${p.name} — плита PIR | Estplast`, `${p.name}: λD ${p.lambdaD} Вт/(м·К), ${p.length} × ${p.width} мм, толщины ${p.thicknesses} мм. Технические данные и DoP.`],
      lv: [`${p.name} — PIR plātne | Estplast`, `${p.name}: λD ${p.lambdaD} W/(m·K), ${p.length} × ${p.width} mm, biezumi ${p.thicknesses} mm. Tehniskie dati un DoP.`],
    }), { property: "og:type", content: "product" }] };
  },
  component: PirProductPage,
  notFoundComponent: () => <SiteLayout><div className="container-editorial py-16"><Link to="/tooted/finnfoam/pir" className="underline">FF-PIR</Link></div></SiteLayout>,
});

function PirProductPage() {
  const p = Route.useLoaderData();
  const tr = useTr();
  const ru = useT().lang === "ru";
  const groups = finnfoamPirSpecs[p.id] ?? [];
  const nm = (n: string) => ru ? (PIR_SPEC_RU[n] ?? n) : n;
  const val = (v: string, u: string) => { const vv = ru ? pirValueRu(v) : v; const uu = ru ? (PIR_UNIT_RU[u] ?? u) : u; return `${vv}${uu && vv !== "–" ? ` ${uu}` : ""}`; };
  const groupTitle = (t: string) => t === "Mõõtmed" ? tr({ et: "Mõõtmed", en: "Dimensions", ru: "Размеры", lv: "Izmēri" }) : tr({ et: "Tehnilised andmed", en: "Technical data", ru: "Технические данные", lv: "Tehniskie dati" });
  return <SiteLayout>
    <PageHero variant="photo" eyebrow={`Finnfoam · FF-PIR · ${tr(PIR_FACING[p.facing])}`} title={p.name}
      lede={`λD ${p.lambdaD} W/(m·K) · ${p.length} × ${p.width} mm · ${p.thicknesses} mm`}
      image={{ src: pirBoard.url, alt: p.name, position: "center" }}
      actions={<>
        <Link to="/kontakt" className={heroButton("photo", "primary")}>{tr({ et: "Küsi pakkumist", en: "Request a quote", ru: "Запросить цену", lv: "Pieprasīt cenu" })}</Link>
        <Link to="/tooted/finnfoam/pir/paigaldusjuhend" className={heroButton("photo", "secondary")}>{tr({ et: "Paigaldusjuhend", en: "Installation guide", ru: "Инструкция по монтажу", lv: "Montāžas instrukcija" })}</Link>
        {p.dopUrl && <a href={p.dopUrl} target="_blank" rel="noopener noreferrer" className={heroButton("photo", "secondary")}>DoP ↗</a>}
      </>}
    />
    <FinnfoamSubnav current="pir" />
    <section className="border-b-2 border-border"><div className="container-editorial py-12 md:py-16">
      <Link to="/tooted/finnfoam/pir" hash={p.id} className="font-bold underline">← {tr({ et: "Kõik FF-PIR tooted", en: "All FF-PIR products", ru: "Все продукты FF-PIR", lv: "Visi FF-PIR produkti" })}</Link>
      {groups.map((g) => <div key={g.title} className="mt-8">
        <h2 className="font-display text-2xl uppercase">{groupTitle(g.title)}</h2>
        <div className="mt-4 overflow-x-auto rounded-sm border-2 border-border">
          <table className="w-full min-w-[36rem] text-left text-base">
            <tbody>{g.rows.map((r, i) => <tr key={i} className="border-b border-border last:border-0">
              <th scope="row" className={`px-4 py-2 font-semibold ${r.sub ? "pl-8 font-normal" : ""}`}>{nm(r.name)}</th>
              <td className="px-4 py-2">{r.value ? val(r.value, r.unit) : (r.code ? "" : "–")}</td>
              <td className="px-4 py-2 text-muted-foreground">{r.code ? (ru ? pirValueRu(r.code) : r.code) : ""}</td>
              <td className="px-4 py-2 text-muted-foreground">{r.standard}</td>
            </tr>)}</tbody>
          </table>
        </div>
      </div>)}
    </div></section>
    <PirGuidesAndDocs />
  </SiteLayout>;
}
