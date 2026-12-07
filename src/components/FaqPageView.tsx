import { Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { PageHero } from "@/components/PageHero";
import { FaqList } from "@/components/FaqList";
import { faqMarkdownPath } from "@/content/faq";
import { useT, useTr } from "@/lib/i18n";

/** The FAQ page body; the language comes from the address (/kkk, /ru/kkk, /en/kkk). */
export function FaqPageView() {
  const tr = useTr();
  const { dictLang } = useT();
  return (
    <SiteLayout>
      <PageHero variant="plain" eyebrow={tr({ et: "KKK", en: "FAQ", ru: "ЧаВо" })} title={tr({ et: "Korduma kippuvad küsimused", en: "Frequently asked questions", ru: "Часто задаваемые вопросы" })} />
      <section className="container-editorial py-12 md:py-16">
        <div className="max-w-4xl"><FaqList /></div>
        <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm font-semibold uppercase tracking-widest text-accent">
          <Link to="/kasulikku" className="hover:underline">{tr({ et: "Juhendid ja joonised →", en: "Guides and drawings →", ru: "Инструкции и чертежи →" })}</Link>
          <a href={faqMarkdownPath(dictLang)} target="_blank" rel="noreferrer" className="hover:underline">{tr({ et: "Lihttekstina (Markdown) ↗", en: "Plain text (Markdown) ↗", ru: "Простым текстом (Markdown) ↗" })}</a>
        </div>
      </section>
    </SiteLayout>
  );
}
