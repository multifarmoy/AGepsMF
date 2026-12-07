import { createFileRoute, notFound } from "@tanstack/react-router";
import { BRAND_SHARE_META } from "@/lib/share-image";
import { SiteLayout } from "@/components/SiteLayout";
import { ArticleNotFound } from "@/components/ArticleNotFound";
import { useT } from "@/lib/i18n";
import { LinkedInIcon } from "@/components/LinkedInIcon";
import { getQuickPost } from "@/lib/quick-posts.functions";
import { getArticle, newsLabels, formatDate } from "@/content/news";

export const Route = createFileRoute("/uudised_/$slug")({
  loader: async ({ params }) => {
    const article = getArticle(params.slug) ?? (await getQuickPost({ data: { slug: params.slug } }).catch(() => null));
    if (!article) throw notFound();
    return { article, image: article.image };
  },
  head: ({ loaderData, match }) => {
    if (!loaderData) {
      return { meta: [{ title: "Artiklit ei leitud — Estplast" }, { name: "robots", content: "noindex" }] };
    }
    const l = match.context.lang === "lv" ? "en" : match.context.lang;
    const title = loaderData.article.title[l] ?? loaderData.article.title.et;
    const excerpt = loaderData.article.excerpt[l] ?? loaderData.article.excerpt.et;
    return {
      meta: [
        { title: `${title} — Estplast` },
        { name: "description", content: excerpt },
        { property: "og:title", content: title },
        { property: "og:description", content: excerpt },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(loaderData.image?.startsWith("https://") ? [{ property: "og:image", content: loaderData.image }, { name: "twitter:image", content: loaderData.image }] : BRAND_SHARE_META),
      ],
    };
  },
  component: ArticlePage,
  notFoundComponent: ArticleNotFound,
});

function ArticlePage() {
  const { slug } = Route.useParams();
  const { dictLang } = useT();
  const l = newsLabels[dictLang];
  const { article } = Route.useLoaderData();

  if (!article) return <ArticleNotFound />;

  return (
    <SiteLayout>
      <article>
        <section className="relative overflow-hidden border-b-2 border-border bg-muted/40">
          <div className="absolute inset-0 dashed-bg" aria-hidden />
          <div className="container-editorial relative py-16 md:py-24">
            <div className="fade-up-delay-1 mt-8 flex items-center gap-3 text-xs font-bold uppercase tracking-widest">
              <span className="bg-accent px-2 py-1 text-accent-foreground">{l.tags[article.tag]}</span>
              <time dateTime={article.date} className="text-muted-foreground">
                {formatDate(article.date, dictLang)}
              </time>
            </div>
            <h1 className="fade-up-delay-2 mt-6 max-w-4xl font-display text-[clamp(1.65rem,8.5vw,2.25rem)] uppercase leading-[1] break-words md:text-6xl">
              {article.title[dictLang]}
            </h1>
            <p className="fade-up-delay-3 mt-8 max-w-2xl text-lg text-foreground/85 md:text-xl">
              {article.excerpt[dictLang]}
            </p>
          </div>
        </section>

        {article.image && (
          <div className="border-b-2 border-border">
            <img
              src={article.image}
              alt={article.title[dictLang]}
              className="max-h-[32rem] w-full object-contain bg-muted"
            />
          </div>
        )}

        <section>
          <div className="container-editorial py-16 md:py-20">
            <div className="max-w-3xl space-y-6 text-lg leading-relaxed text-foreground/90">
              {article.body[dictLang].map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            {article.linkedin && (
              <a
                href={article.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-10 inline-flex items-center gap-2 rounded-sm border-2 border-accent px-4 py-2 text-sm font-bold uppercase tracking-wide text-accent hover:bg-accent hover:text-accent-foreground"
              >
                <LinkedInIcon /> {dictLang === "ru" ? "Смотреть в LinkedIn" : dictLang === "en" ? "View on LinkedIn" : "Vaata LinkedInis"} ↗
              </a>
            )}

            {article.pdf && (
              <div className="mt-12 max-w-3xl rounded-sm border-2 border-accent bg-accent/10 p-6">
                <div className="text-xs font-bold uppercase tracking-[0.2em] text-accent">{l.attachment}</div>
                <a
                  href={article.pdf.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 block font-display text-xl break-words hover:text-accent"
                >
                  {article.pdf.label[dictLang]} <span aria-hidden>↗</span>
                </a>
              </div>
            )}
          </div>
        </section>
      </article>
    </SiteLayout>
  );
}
