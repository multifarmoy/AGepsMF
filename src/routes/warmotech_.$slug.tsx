import { createFileRoute, notFound } from "@tanstack/react-router";
import { BrandProductPage, productHead } from "@/components/BrandProductPage";
import { getWarmotechProduct } from "@/content/warmotech-products";
import { useTr } from "@/lib/i18n";
import { SITE, langPath } from "@/lib/lang-path";

export const Route = createFileRoute("/warmotech_/$slug")({
  loader: ({ params }) => { const p = getWarmotechProduct(params.slug); if (!p) throw notFound(); return p; },
  head: ({ loaderData: p, match }) => {
    if (!p) return { meta: [{ title: "Toode pole saadaval — Estplast" }, { name: "robots", content: "noindex" }] };
    const lang = match.context.lang;
    const T = {
      et: [`${p.name} — termoraam akna paigaldamiseks | Estplast`, `${p.name}: ${p.tagline.et}. Tehnilised andmed, sertifikaadid, paigaldusjuhend ja pakkumine Estplastilt.`],
      en: [`${p.name} — thermal frame for window installation | Estplast`, `${p.name}: ${p.tagline.en}. Technical data, certificates, installation guide and quotes from Estplast.`],
      ru: [`${p.name} — терморама для монтажа окон | Estplast`, `${p.name}: ${p.tagline.ru}. Технические данные, сертификаты, инструкция по монтажу и предложение от Estplast.`],
      lv: [`${p.name} — termorāmis logu montāžai | Estplast`, `${p.name}: ${p.tagline.lv}. Tehniskie dati, sertifikāti, montāžas instrukcija un Estplast piedāvājums.`],
    } as const;
    const [title, description] = T[lang];
    return productHead({ title, description, url: `${SITE}${langPath(lang, `/warmotech/${p.slug}`)}`, image: p.photos[0].src, brand: "Warmotech" });
  },
  component: () => {
    const p = Route.useLoaderData();
    const tr = useTr();
    return <BrandProductPage p={{ name: p.name, sourceUrl: p.sourceUrl, docs: p.docs.map((d) => ({ url: d.url, label: tr(d.label) })), photos: p.photos.map((ph) => ({ src: ph.src, alt: tr(ph.alt) })), tagline: tr(p.tagline), intro: p.intro.map(tr), specs: p.specs.map(([k, v]) => [tr(k), tr(v)] as [string, string]), certs: p.certs.map(tr), suits: p.suits.map(tr), brand: "Warmotech", backTo: "/warmotech", heroImage: p.photos[0].src, contact: { name: "Kert", phone: "+372 520 0681" }, guide: "mis-on-warmotech", webDocs: p.webDocs?.map((d) => ({ slug: d.slug, label: tr(d.label) })), related: [{ label: "warmotech.com", href: p.sourceUrl }] }} />;
  },
});
