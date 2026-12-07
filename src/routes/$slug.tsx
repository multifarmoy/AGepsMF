import { createFileRoute, notFound } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/SiteLayout";
import { PageHero } from "@/components/PageHero";
import { PageSectionsRenderer } from "@/components/PageSectionsRenderer";
import { BRAND_SHARE_META } from "@/lib/share-image";
import { useT } from "@/lib/i18n";
import { getCmsPage } from "@/lib/cms.functions";
import { pickCms, slugProblem } from "@/lib/cms";
import { SITE } from "@/lib/lang-path";

const pageQuery = (slug: string) =>
  queryOptions({ queryKey: ["cms-page", slug], queryFn: () => getCmsPage({ slug }), staleTime: 60_000 });

/** Pages staff create in the dashboard (Töölaud → Lehed), at estplast.ee/<address>. */
export const Route = createFileRoute("/$slug")({
  loader: async ({ params, context }) => {
    if (slugProblem(params.slug)) throw notFound();
    const page = await context.queryClient.ensureQueryData(pageQuery(params.slug));
    if (!page) throw notFound();
    return page;
  },
  head: ({ loaderData: p }) => {
    if (!p) return { meta: [{ title: "Lehte ei leitud — Estplast" }, { name: "robots", content: "noindex" }] };
    const t = p.content.et;
    const desc = t.description || t.lede || t.title;
    const img = p.heroImage?.startsWith("https://") ? p.heroImage : null;
    return {
      meta: [
        { title: `${t.title} — Estplast` },
        { name: "description", content: desc },
        { property: "og:title", content: `${t.title} — Estplast` },
        { property: "og:description", content: desc },
        { property: "og:type", content: "article" },
        { property: "og:url", content: `${SITE}/${p.slug}` },
        { name: "twitter:card", content: "summary_large_image" },
        ...(img ? [{ property: "og:image", content: img }, { name: "twitter:image", content: img }] : BRAND_SHARE_META),
      ],
      links: [{ rel: "canonical", href: `${SITE}/${p.slug}` }],
    };
  },
  component: CmsPage,
});

function CmsPage() {
  const { slug } = Route.useParams();
  const { data: page } = useSuspenseQuery(pageQuery(slug));
  const { lang } = useT();
  if (!page) return null;
  const { text, lang: shown } = pickCms(page.content, lang);
  const html = page.html[shown] ?? "";
  const sections = page.sections[shown] ?? text.sections ?? [];

  return (
    <SiteLayout>
      <PageHero
        variant={page.heroImage ? "photo" : "plain"}
        size="compact"
        title={text.title}
        lede={text.lede || undefined}
        image={page.heroImage ? { src: page.heroImage, alt: text.title } : undefined}
      />
      <section lang={shown} className="container-editorial space-y-12 py-14 md:py-20">
        {sections.length > 0 && <PageSectionsRenderer sections={sections} />}
        {html && (
          <article
            className={`data-doc guide-article ${sections.length ? "mx-auto max-w-4xl" : "mx-auto max-w-3xl"}`}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        )}
      </section>
    </SiteLayout>
  );
}
