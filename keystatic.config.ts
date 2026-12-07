/**
 * Keystatic schema for Estplast content (Git-based editor, primary for long-form content).
 * Mirrors the existing shapes:
 *  - guides  → src/content/kasulikku/*.md  (front matter: title, source_url, language; Markdown/HTML body)
 *  - news    → src/content/uudised/*.yaml  (same fields as NewsArticle in src/content/news.ts, ET/EN/RU)
 * Quick posts from the staff portal stay in the database; both feeds merge by date on /uudised.
 * Requires `@keystatic/core` (and the Astro/Next integration) on the host that runs the editor.
 */
import { config, collection, fields } from "@keystatic/core";

const lang3 = (label: string, multiline = false) =>
  fields.object(
    {
      et: fields.text({ label: `${label} (ET)`, multiline, validation: { isRequired: true } }),
      en: fields.text({ label: `${label} (EN)`, multiline }),
      ru: fields.text({ label: `${label} (RU)`, multiline }),
    },
    { label },
  );

const paragraphs = (code: string) =>
  fields.array(fields.text({ label: `Lõik (${code})`, multiline: true }), {
    label: `Sisu (${code.toUpperCase()})`,
    itemLabel: (p) => p.value.slice(0, 60) || "Lõik",
  });

export default config({
  storage: { kind: "github", repo: { owner: "ESTPLAST_OWNER", name: "ESTPLAST_REPO" } },
  ui: { brand: { name: "Estplast" } },
  collections: {
    guides: collection({
      label: "Kasulikku — juhendid",
      slugField: "title",
      path: "src/content/kasulikku/*",
      format: { contentField: "content" },
      entryLayout: "content",
      columns: ["title", "language"],
      schema: {
        title: fields.slug({ name: { label: "Pealkiri" } }),
        source_url: fields.url({ label: "Algallikas (estplast.ee)" }),
        language: fields.select({
          label: "Keel",
          options: [
            { label: "Eesti", value: "et" },
            { label: "English", value: "en" },
            { label: "Русский", value: "ru" },
          ],
          defaultValue: "et",
        }),
        // Guides contain semantic tables and guide-* HTML blocks, so keep plain Markdown (not rich text).
        content: fields.mdx({ label: "Sisu", extension: "md" }),
      },
    }),
    news: collection({
      label: "Uudised ja artiklid",
      slugField: "slug",
      path: "src/content/uudised/*",
      format: "yaml",
      columns: ["date", "tag"],
      schema: {
        slug: fields.slug({ name: { label: "Aadress (slug)" } }),
        date: fields.date({ label: "Kuupäev", validation: { isRequired: true } }),
        tag: fields.select({
          label: "Kategooria",
          options: [
            { label: "Uudis", value: "uudis" },
            { label: "Artikkel", value: "artikkel" },
            { label: "Juhend", value: "juhend" },
          ],
          defaultValue: "uudis",
        }),
        image: fields.image({ label: "Kaanepilt", directory: "public/images/uudised", publicPath: "/images/uudised/" }),
        title: lang3("Pealkiri"),
        excerpt: lang3("Kokkuvõte", true),
        body: fields.object({ et: paragraphs("et"), en: paragraphs("en"), ru: paragraphs("ru") }, { label: "Sisu" }),
        linkedin: fields.url({ label: "LinkedIni postitus (valikuline)" }),
        pdf: fields.conditional(fields.checkbox({ label: "Lisa PDF" }), {
          true: fields.object({
            href: fields.file({ label: "PDF", directory: "public/files/uudised", publicPath: "/files/uudised/" }),
            label: lang3("Faili nimi"),
          }),
          false: fields.empty(),
        }),
      },
    }),
  },
});
