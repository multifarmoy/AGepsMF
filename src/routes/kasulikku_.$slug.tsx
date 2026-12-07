import type { MouseEvent as ReactMouseEvent } from "react";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { PolymerComparison } from "@/components/PolymerComparison";
import { EtOnlyNotice } from "@/components/EtOnlyNotice";
import { SiteLayout } from "@/components/SiteLayout";
import { GUIDES, getGuideAllLangs, guideMarkdownFile, guideMarkdownView, type GuideLang, type GuideSlug } from "@/lib/guides.functions";
import { useT, useTr } from "@/lib/i18n";
import { BRAND_SHARE_META } from "@/lib/share-image";
import { getGuideOverrides } from "@/lib/content-editor.functions";

const LANG = {
  et: { et: "eesti", en: "Estonian", ru: "эстонский" },
  en: { et: "inglise", en: "English", ru: "английский" },
  ru: { et: "vene", en: "Russian", ru: "русский" },
  lv: { et: "läti", en: "Latvian", ru: "латышский", lv: "latviešu" },
} as const;

export const Route = createFileRoute("/kasulikku_/$slug")({
  loader: async ({ params }) => {
    if (!Object.hasOwn(GUIDES, params.slug)) throw notFound();
    const [all, edits] = await Promise.all([getGuideAllLangs(params.slug), getGuideOverrides({ data: { slug: params.slug } })]);
    return { ...all, edits };
  },
  head: ({ params, match, loaderData }) => {
    const g = GUIDES[params.slug as GuideSlug];
    if (!g) return { meta: [{ title: "Unavailable" }, { name: "robots", content: "noindex" }] };
    // Translated articles get their own title in that language; others keep the original title.
    const tl = g.translations?.[match.context.lang as GuideLang];
    // Pages shown in Estonian (no translation for this language) carry the Estonian edit.
    const ed = loaderData?.edits[(match.context.lang as "et" | "en" | "ru" | "lv") ?? "et"] ?? (g.translations?.[(match.context.lang === "lv" ? "en" : match.context.lang) as GuideLang] ? undefined : loaderData?.edits.et);
    const t = ed ? { title: ed.title, desc: ed.description } : tl ?? g;
    return {
      meta: [
        { title: `${t.title} | Estplast` },
        { name: "description", content: t.desc },
        { property: "og:title", content: t.title },
        { property: "og:description", content: t.desc },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
        ...BRAND_SHARE_META,
      ],
      links: [
        { rel: "alternate", type: "text/markdown", href: guideMarkdownFile(params.slug) },
        ...(Object.keys(g.translations ?? {}) as GuideLang[]).map((l) => ({ rel: "alternate", type: "text/markdown", hrefLang: l, href: guideMarkdownFile(params.slug, l) })),
      ],
    };
  },
  component: GuidePage,
});

function GuidePage() {
  const { slug } = Route.useParams();
  const { et, translated, edits } = Route.useLoaderData();
  const { dictLang, lang: visitorLang } = useT();
  const tr = useTr();
  const base = GUIDES[slug as GuideSlug];
  // Show the translated article when one exists for the visitor's language; otherwise the original.
  // Staff edits (dashboard → Tekstid) win over the built-in text for that language.
  const edit = visitorLang === "lv" && edits.lv ? edits.lv : visitorLang === "lv" && translated.lv ? undefined : edits[dictLang as "et" | "en" | "ru"];
  const lang: GuideLang | null = visitorLang === "lv" && translated.lv && !edits.lv ? "lv" : dictLang !== "et" && (translated[dictLang] || edit) ? dictLang : null;
  const { html, toc } = edit ?? (lang ? translated[lang] ?? et : edits.et ?? et);
  const historyParts = slug === "eps-history" ? html.split(/<div class="eps-history-comparison"><\/div>\s*/) : null;
  const base2 = lang && base.translations?.[lang] ? { ...base, ...base.translations[lang], lang } : lang ? { ...base, lang } : base;
  const g = edit ? { ...base2, title: edit.title, desc: edit.description || base2.desc } : base2;
  const sections = toc.filter((t) => t.level === 2).length;
  const btn = "inline-flex items-center justify-center gap-2 rounded-sm border-2 px-4 py-2.5 text-sm font-bold uppercase tracking-wide transition-colors";

  const downloads = (
    <div className="flex flex-col gap-2">
      {g.pdf ? (
        <>
          <a href={g.pdf} download className={`${btn} border-accent bg-accent text-accent-foreground hover:opacity-90`}>{tr({ et: "Lae alla PDF ↓", en: "Download PDF ↓", ru: "Скачать PDF ↓" })}</a>
          <a href={g.pdf} target="_blank" rel="noreferrer" className={`${btn} border-border hover:border-accent hover:text-accent`}>{tr({ et: "Ava PDF ↗", en: "Open PDF ↗", ru: "Открыть PDF ↗" })}</a>
        </>
      ) : (
        <button type="button" onClick={() => window.print()} className={`${btn} border-accent bg-accent text-accent-foreground hover:opacity-90`}>{tr({ et: "Salvesta PDF-ina ↓", en: "Save as PDF ↓", ru: "Сохранить как PDF ↓", lv: "Saglabāt PDF ↓" })}</button>
      )}
      {g.official && <a href={g.official.href} target="_blank" rel="noreferrer" className={`${btn} border-border hover:border-accent hover:text-accent`}>{g.official.label} ↗</a>}
      <a href={guideMarkdownView(slug, lang ?? undefined)} target="_blank" rel="noreferrer" className={`${btn} border-border hover:border-accent hover:text-accent`}>{tr({ et: "Vaata Markdowni ↗", en: "View Markdown ↗", ru: "Открыть Markdown ↗", lv: "Skatīt Markdown ↗" })}</a>
      <a href={guideMarkdownFile(slug, lang ?? undefined)} download={`${slug}${lang ? `.${lang}` : ""}.md`} className={`${btn} border-border hover:border-accent hover:text-accent`}>{tr({ et: "Lae alla .md ↓", en: "Download .md ↓", ru: "Скачать .md ↓", lv: "Lejupielādēt .md ↓" })}</a>
    </div>
  );

  // In-page jumps replace the history entry, so the browser Back button leaves the article instead of scrolling back through it.
  const jump = (e: ReactMouseEvent) => {
    const a = (e.target as HTMLElement).closest("a");
    const href = a?.getAttribute("href");
    if (!href?.startsWith("#") || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const el = document.getElementById(decodeURIComponent(href.slice(1)));
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(history.state, "", href);
  };

  const tocList = (
    <ol className="guide-toc" onClick={jump}>
      {toc.map((t) => (
        <li key={t.id} className={t.level === 3 ? "guide-toc-sub" : undefined}>
          <a href={`#${t.id}`}>{t.text}</a>
        </li>
      ))}
    </ol>
  );

  return (
    <SiteLayout>
      <div className="guide-page">
        <section className="relative isolate overflow-hidden border-b-2 border-border bg-muted/40">
          <div className="guide-noprint absolute inset-0 z-0 dashed-bg" aria-hidden />
          <div className="container-editorial relative z-10 py-10 md:py-14">
            {!lang && <EtOnlyNotice className="guide-noprint mt-6 max-w-3xl" />}
            <p className="mt-8 text-sm font-bold uppercase tracking-[0.2em] text-accent">
              {g.pdf ? tr({ et: "Dokument", en: "Document", ru: "Документ" }) : tr({ et: "Artikkel", en: "Article", ru: "Статья", lv: "Raksts" })}{g.publisher ? ` · ${g.publisher}` : ""}
            </p>
            <h1 lang={g.lang} className="guide-title mt-4 max-w-5xl font-display text-3xl uppercase sm:text-4xl md:text-6xl">{g.title}</h1>
            <p className="mt-6 max-w-3xl text-lg leading-relaxed text-muted-foreground">{g.desc}</p>
            {(g.pdf || g.official) && (
              <div className="guide-noprint mt-8 flex flex-wrap gap-3">
                {g.pdf && <a href={g.pdf} download className={`${btn} border-accent bg-accent text-accent-foreground hover:opacity-90`}>{tr({ et: "Lae alla PDF ↓", en: "Download PDF ↓", ru: "Скачать PDF ↓" })}</a>}
                {g.official && <a href={g.official.href} target="_blank" rel="noreferrer" className={`${btn} border-foreground hover:border-accent hover:text-accent`}>{g.official.label} ↗</a>}
              </div>
            )}
            <dl className="guide-facts mt-8">
              {g.pages ? <div><dt>{tr({ et: "Originaal", en: "Original", ru: "Оригинал" })}</dt><dd>PDF · {g.pages} {tr({ et: "lk", en: "p.", ru: "стр." })}</dd></div> : null}
              <div><dt>{tr({ et: "Keel", en: "Language", ru: "Язык", lv: "Valoda" })}</dt><dd>{tr(LANG[g.lang])}</dd></div>
              {sections > 0 ? <div><dt>{tr({ et: "Peatükke", en: "Chapters", ru: "Разделов", lv: "Sadaļas" })}</dt><dd>{sections}</dd></div> : null}
              <div><dt>{tr({ et: "Vormingud", en: "Formats", ru: "Форматы", lv: "Formāti" })}</dt><dd>{tr({ et: "Veebileht", en: "Web page", ru: "Веб-страница", lv: "Tīmekļa lapa" })}{g.pdf ? " · PDF" : ""} · Markdown</dd></div>
            </dl>
          </div>
        </section>

        <div className="container-editorial grid gap-10 py-10 lg:grid-cols-12 lg:gap-14 md:py-14">
          <aside className="guide-aside guide-noprint lg:col-span-4 xl:col-span-3">
            <div className="lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pr-2">
              <div className="rounded-sm border-2 border-border bg-card p-5">
                <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">{tr({ et: "Lae alla", en: "Download", ru: "Скачать", lv: "Lejupielāde" })}</h2>
                {downloads}
              </div>
              {toc.length > 1 && (
                <>
                  <details className="guide-toc-box mt-6 rounded-sm border-2 border-border bg-card p-5 lg:hidden">
                    <summary className="cursor-pointer text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">{tr({ et: "Sisukord", en: "Contents", ru: "Содержание", lv: "Saturs" })} ({toc.length})</summary>
                    <div className="mt-4">{tocList}</div>
                  </details>
                  <nav aria-label={tr({ et: "Sisukord", en: "Contents", ru: "Содержание", lv: "Saturs" })} className="mt-6 hidden rounded-sm border-2 border-border bg-card p-5 lg:block">
                    <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">{tr({ et: "Sisukord", en: "Contents", ru: "Содержание", lv: "Saturs" })}</h2>
                    {tocList}
                  </nav>
                </>
              )}
            </div>
          </aside>

          <div className="min-w-0 lg:col-span-8 xl:col-span-9">
            {historyParts && historyParts.length === 2 ? (
              <article className="data-doc guide-article min-w-0" lang={g.lang} onClick={jump}>
                <div dangerouslySetInnerHTML={{ __html: historyParts[0] ?? "" }} />
                <PolymerComparison />
                <div dangerouslySetInnerHTML={{ __html: historyParts[1] ?? "" }} />
              </article>
            ) : <article className="data-doc guide-article min-w-0" lang={g.lang} onClick={jump} dangerouslySetInnerHTML={{ __html: html }} />}
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
