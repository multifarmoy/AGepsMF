import { seoMeta } from "@/lib/lang-path";
import { createFileRoute } from "@tanstack/react-router";
import { BRAND_SHARE_META } from "@/lib/share-image";
import { FaqPageView } from "@/components/FaqPageView";
import { faqJsonLd, localizedFaq } from "@/content/faq";

export const Route = createFileRoute("/kkk")({
  head: ({ match }) => ({
    meta: [
      ...seoMeta(match.context.lang, { et: ["KKK — korduma kippuvad küsimused | Estplast", "Vastused EPS soojustuse valiku, soojustakistuse, tuleohutuse, niiskuse ja tarne kohta."], en: ["FAQ — EPS and XPS insulation questions | Estplast", "Answers on choosing EPS and XPS insulation, thermal resistance, fire safety, moisture, delivery and recycling — from Estplast, the maker in Maardu."], ru: ["Часто задаваемые вопросы об утеплителе EPS и XPS | Estplast", "Ответы о выборе утеплителя EPS и XPS, термическом сопротивлении, пожарной безопасности, влаге, доставке и переработке — от производителя Estplast, Маарду."] }),
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }, ...BRAND_SHARE_META,
    ],
    links: [
      { rel: "alternate", type: "text/markdown", hrefLang: "et", href: "/kkk.md" },
      { rel: "alternate", type: "text/markdown", hrefLang: "en", href: "/kkk.en.md" },
      { rel: "alternate", type: "text/markdown", hrefLang: "ru", href: "/kkk.ru.md" },
    ],
    scripts: [{ type: "application/ld+json", children: JSON.stringify({ ...faqJsonLd(localizedFaq(match.context.lang === "et" ? "et" : match.context.lang === "ru" ? "ru" : "en")), inLanguage: match.context.lang }) }],
  }),
  component: () => <FaqPageView />,
});
