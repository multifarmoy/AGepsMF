import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { EtOnlyNotice } from "@/components/EtOnlyNotice";
import { SiteLayout } from "@/components/SiteLayout";
import { DATA_BRANDS, getProductData, type DataBrand } from "@/lib/product-data.functions";


export const Route = createFileRoute("/andmed/$brand")({
  loader: async ({ params }) => {
    if (!(params.brand in DATA_BRANDS)) throw notFound();
    return getProductData({ data: params.brand });
  },
  head: ({ params }) => {
    const b = DATA_BRANDS[params.brand as DataBrand];
    if (!b) return { meta: [{ title: "Andmed puuduvad" }, { name: "robots", content: "noindex" }] };
    return {
      meta: [
        { title: `${b.title} | Estplast` },
        { name: "description", content: b.desc },
        { property: "og:title", content: b.title },
        { property: "og:description", content: b.desc },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary" },
      ],
      links: [
        { rel: "alternate", type: "text/markdown", href: `/data/${params.brand}.md` },
      ],
    };
  },
  component: DataPage,
});

function DataPage() {
  const { brand } = Route.useParams();
  const { html } = Route.useLoaderData();
  return (
    <SiteLayout>
      <section className="container-editorial py-10 md:py-14">
        <nav className="flex flex-wrap gap-3 text-base font-bold uppercase">
          {(Object.keys(DATA_BRANDS) as DataBrand[]).map((k) => (
            <Link key={k} to="/andmed/$brand" params={{ brand: k }}
              className={`rounded-sm border-2 px-4 py-2 ${k === brand ? "border-accent bg-accent text-accent-foreground" : "border-border"}`}>
              {k === "estplast-eps" ? "Estplast EPS" : k === "finnfoam" ? "Finnfoam" : "Warmotech"}
            </Link>
          ))}
          <a href={`/data/${brand}.md`} className="rounded-sm border-2 border-border px-4 py-2">Markdown ↓</a>
        </nav>
        <EtOnlyNotice className="mt-6 max-w-3xl" />
        <article className="data-doc mt-8 min-w-0" dangerouslySetInnerHTML={{ __html: html }} />
        <p className="mt-10 text-sm text-muted-foreground">Andmed on kogutud tootjate tootelehtedelt ja toimivusdeklaratsioonidest. Projekteerimisel kasuta tootja kehtivat DoP-d.</p>
      </section>
    </SiteLayout>
  );
}
