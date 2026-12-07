import { createFileRoute, notFound } from "@tanstack/react-router";
import { productHead } from "@/components/BrandProductPage";
import { FinnfoamProductView } from "@/components/FinnfoamProductView";
import { finnfoamXps, finnfoamXpsI18n } from "@/content/finnfoam-xps";
import { finnfoamXpsSpecs } from "@/content/finnfoam-xps-specs";
import { SITE, langPath } from "@/lib/lang-path";

// One route for every language (/tooted/finnfoam/…, /ru/tooted/finnfoam/…, /en/…): the title follows the address.
export const Route = createFileRoute("/tooted/finnfoam_/$slug")({
  loader: ({ params }) => { const p = finnfoamXps.find((x) => x.slug === params.slug); if (!p) throw notFound(); return p; },
  head: ({ loaderData: p, match }) => {
    if (!p) return { meta: [{ title: "Toode pole saadaval — Estplast" }, { name: "robots", content: "noindex" }] };
    const lang = match.context.lang;
    const loc = lang === "et" ? { edge: p.edge, use: p.use } : finnfoamXpsI18n[p.slug]?.[lang] ?? { edge: p.edge, use: p.use };
    const lambda = finnfoamXpsSpecs[p.slug]?.[0]?.rows.lambdaD?.value ?? p.lambdaDeclared;
    const first = loc.use.split(",")[0].toLowerCase();
    const T = {
      et: [`${p.name} XPS-plaat — ${first} | Estplast`, `${p.name} (${loc.edge.toLowerCase()}): ${loc.use}. Mõõdud ${p.dimensions} mm, paksused ${p.thicknesses}. Finnfoam XPS Estplastilt.`],
      en: [`${p.name} XPS board — ${first} | Estplast`, `${p.name} (${loc.edge.toLowerCase()}): ${loc.use.toLowerCase()}. Classes ${p.variants.join(", ")}${lambda ? `, λD ${lambda} W/(m·K)` : ""}. Technical data, declarations and source — finnfoam.ee. Sold by Estplast, Maardu.`],
      ru: [`${p.name} — плиты XPS Finnfoam: ${first} | Estplast`, `${p.name} (${loc.edge.toLowerCase()}): ${loc.use.toLowerCase()}. Классы ${p.variants.join(", ")}${lambda ? `, λD ${lambda} Вт/(м·К)` : ""}. Технические данные, декларации и источник — finnfoam.ee. Продаёт Estplast, Маарду.`],
      lv: [`${p.name} — Finnfoam XPS plātnes: ${first} | Estplast`, `${p.name} (${loc.edge.toLowerCase()}): ${loc.use.toLowerCase()}. Klases ${p.variants.join(", ")}${lambda ? `, λD ${lambda} W/(m·K)` : ""}. Tehniskie dati, deklarācijas un avots — finnfoam.ee. Pārdod Estplast, Mārdu.`],
    } as const;
    const [title, description] = T[lang];
    return productHead({ title, description, url: `${SITE}${langPath(match.context.lang, `/tooted/finnfoam/${p.slug}`)}`, image: "/images/kasulikku/finnfoam-xps-plaadid.jpg", brand: "Finnfoam" });
  },
  component: () => <FinnfoamProductView p={Route.useLoaderData()} />,
});
