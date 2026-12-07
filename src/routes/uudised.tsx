import { seoMeta } from "@/lib/lang-path";
import { LinkedInIcon } from "@/components/LinkedInIcon";
import { BRAND_SHARE_META } from "@/lib/share-image";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { useT } from "@/lib/i18n";
import { news, newsLabels, formatDate } from "@/content/news";
import { listQuickPosts } from "@/lib/quick-posts.functions";

export const Route = createFileRoute("/uudised")({
  head: ({ match }) => ({
    meta: [
      ...seoMeta(match.context.lang, { et: ["Uudised ja artiklid — Estplast", "Estplasti tootenovused, tehnilised artiklid ja juhendmaterjalid EPS-soojustuse kohta."], en: ["News and articles — Estplast", "Estplast product news, technical articles and guides on EPS insulation."], ru: ["Новости и статьи — Estplast", "Новинки продукции Estplast, технические статьи и руководства по утеплителю EPS."] }),
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }, ...BRAND_SHARE_META,
    ],
  }),
  loader: async () => ({ quick: await listQuickPosts().catch(() => []) }),
  component: NewsPage,
});

function NewsPage() {
  const { dictLang } = useT();
  const l = newsLabels[dictLang];
  const { quick } = Route.useLoaderData();
  const sorted = [...quick, ...news].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <SiteLayout>
      <section className="relative overflow-hidden border-b-2 border-border bg-muted/40">
        <div className="absolute inset-0 dashed-bg" aria-hidden />
        <div className="container-editorial relative py-20 md:py-28">
          <div className="fade-up inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-accent">
            <span className="h-1.5 w-8 bg-accent" />
            {l.eyebrow}
          </div>
          <h1 className="fade-up-delay-1 mt-6 max-w-3xl font-display text-[clamp(2rem,10vw,3rem)] uppercase leading-[0.95] break-words md:text-7xl">
            {l.title}
          </h1>
          <p className="fade-up-delay-2 mt-8 max-w-2xl text-lg text-foreground/85 md:text-xl">{l.lede}</p>
        </div>
      </section>

      <section>
        <div className="container-editorial py-16 md:py-20">
          {sorted.length === 0 ? (
            <p className="text-lg text-muted-foreground">{l.empty}</p>
          ) : (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {sorted.map((a, i) => (
                <Link
                  key={a.slug}
                  to="/uudised/$slug"
                  params={{ slug: a.slug }}
                  className="group flex flex-col overflow-hidden rounded-sm border-2 border-border bg-card transition-colors hover:border-accent"
                  style={{ animation: `fade-up 0.6s ease-out ${i * 0.06}s both` }}
                >
                  {a.image ? (
                    <div className="aspect-[16/10] overflow-hidden border-b-2 border-border bg-muted">
                      <img
                        src={a.image}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  ) : (
                    <div className="aspect-[16/10] border-b-2 border-border dashed-bg-strong opacity-70" />
                  )}
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-widest">
                      <span className="bg-accent px-2 py-1 text-accent-foreground">{l.tags[a.tag]}</span>
                      <time dateTime={a.date} className="text-muted-foreground">
                        {formatDate(a.date, dictLang)}
                      </time>
                    </div>
                    <h2 className="mt-4 font-display text-[clamp(1.25rem,6.5vw,1.5rem)] leading-tight break-words group-hover:text-accent md:text-xl xl:text-2xl">
                      {a.title[dictLang]}
                    </h2>
                    <p className="mt-3 flex-1 text-base text-muted-foreground">{a.excerpt[dictLang]}</p>
                    {a.linkedin && (
                      <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        <LinkedInIcon className="h-3.5 w-3.5" /> LinkedIn
                      </span>
                    )}
                    <span className="mt-5 text-sm font-bold uppercase tracking-wide text-accent">
                      {l.readMore} →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </SiteLayout>
  );
}
