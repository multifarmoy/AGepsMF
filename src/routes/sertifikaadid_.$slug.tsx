import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { declarationFor } from "@/content/certificates";
import { declarationCopy as c } from "@/content/declaration-copy";
import { SiteLayout } from "@/components/SiteLayout";
import { PageHero } from "@/components/PageHero";
import { Button } from "@/components/ui/button";
import { useT, useTr } from "@/lib/i18n";
import { BRAND_SHARE_META } from "@/lib/share-image";
import { Download, ExternalLink, ArrowRight, FileText } from "lucide-react";

export const Route = createFileRoute("/sertifikaadid_/$slug")({
  loader: ({ params }) => {
    const d = declarationFor(params.slug);
    if (!d) throw notFound();
    return d;
  },
  head: ({ loaderData: d, match }) => {
    if (!d) return { meta: [{ title: "Document unavailable — Estplast" }, { name: "robots", content: "noindex" }] };
    const lang = match.context.lang;
    const title = `${d.declaredName} — ${c.title[lang]} | Estplast`;
    const description = `${c.title[lang]} ${d.number}. ${c.product[lang]}: ${d.declaredName}. ${c.original[lang]}.`;
    return { meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }, ...BRAND_SHARE_META] };
  },
  component: DeclarationPage,
});

function DeclarationPage() {
  const d = Route.useLoaderData();
  const tr = useTr();
  const { lang } = useT();
  return <SiteLayout>
    <PageHero variant="plain" size="compact" eyebrow={tr(c.title)} title={d.declaredName} lede={d.number} />
    <section className="container-editorial py-8 md:py-10">
      <dl className="grid gap-x-8 gap-y-4 border-b border-border pb-6 md:grid-cols-2">
        {[[tr(c.product), d.declaredName], [tr(c.number), d.number], [tr(c.date), d.signedAt || "–"], [tr(c.code), d.code || "–"]].map(([label, value]) => <div key={label} className="min-w-0"><dt className="text-sm text-body-soft">{label}</dt><dd className="mt-1 break-words font-semibold">{value}</dd></div>)}
      </dl>
      <div className="my-5 flex flex-wrap gap-3">
        <Button asChild variant="outline"><a href={d.url} target="_blank" rel="noopener noreferrer"><ExternalLink />{tr(c.pdf)}</a></Button>
        <Button asChild variant="outline"><a href={d.url} download={d.file}><Download />{tr(c.download)}</a></Button>
        <Button asChild variant="outline"><a href={`/sertifikaadid/md/${d.slug}?lang=${lang}`}><FileText />Markdown</a></Button>
        {d.productSlug && <Button asChild variant="outline"><Link to="/products/$slug" params={{ slug: d.productSlug }}><ArrowRight />{tr(c.related)}</Link></Button>}
      </div>
      <h2 className="mb-3 text-lg font-semibold">{tr(c.original)}</h2>
      <iframe src={`${d.url}#view=FitH`} title={`${tr(c.original)} — ${d.declaredName}`} className="h-[70vh] min-h-[420px] w-full border border-border bg-muted" loading="lazy" />
      {d.text && <details className="mt-6 border-y border-border py-4">
        <summary className="cursor-pointer font-semibold">{tr(c.text)}</summary>
        <pre className="mt-4 whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-body-soft">{d.text}</pre>
      </details>}
    </section>
  </SiteLayout>;
}