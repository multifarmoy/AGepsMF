// Raw Markdown sources, loaded lazily per guide on the server only.
const raw = import.meta.glob<string>("/src/content/kasulikku/*.md", { query: "?raw", import: "default" });

export async function readGuideMarkdown(slug: string, lang?: "en" | "ru" | "lv" | null): Promise<string | null> {
  const load = raw[`/src/content/kasulikku/${slug}${lang ? `.${lang}` : ""}.md`];
  return load ? load() : null;
}
