/** Pure helpers for the staff text editor: find a word in titles and Markdown, with short snippets. */
export type SearchDoc = { key: string; group: string; label: string; lang: string; title: string; description: string; body: string };
export type SearchHit = { key: string; group: string; label: string; lang: string; count: number; snippets: string[] };

const norm = (s: string) => s.toLocaleLowerCase("et");

export function searchDocs(docs: SearchDoc[], query: string, maxSnippets = 3): SearchHit[] {
  const q = norm(query.trim());
  if (q.length < 2) return [];
  const hits: SearchHit[] = [];
  for (const d of docs) {
    const text = `${d.title}\n${d.description}\n${d.body}`;
    const low = norm(text);
    let count = 0;
    const snippets: string[] = [];
    for (let i = low.indexOf(q); i !== -1; i = low.indexOf(q, i + q.length)) {
      count++;
      if (snippets.length < maxSnippets) {
        const a = Math.max(0, i - 50), b = Math.min(text.length, i + q.length + 50);
        snippets.push(`${a > 0 ? "…" : ""}${text.slice(a, b).replace(/\s+/g, " ")}${b < text.length ? "…" : ""}`);
      }
    }
    if (count) hits.push({ key: d.key, group: d.group, label: d.label, lang: d.lang, count, snippets });
  }
  return hits.sort((x, y) => y.count - x.count);
}

/** Markdown body without the YAML front matter. */
export const stripFrontMatter = (raw: string) => raw.replace(/^---[\s\S]*?---\s*/, "");
