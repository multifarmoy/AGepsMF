import { Marked, marked, type Tokens } from "marked";

const escHtml = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** Staff-edited text: only the layout tags the guides use survive (class/src/alt/size attributes,
 *  safe image URLs); anything else is shown as text, never run. */
const ALLOWED_TAGS = new Set(["figure", "figcaption", "img", "div", "section", "span", "p", "strong", "em", "b", "i", "br", "h3", "h4", "ul", "ol", "li", "small", "sup", "sub"]);
const ALLOWED_ATTRS = new Set(["class", "src", "alt", "width", "height", "loading", "title"]);
const safeUrl = (u: string) => /^(https?:\/\/|\/(?!\/))/i.test(u.trim());
export function sanitizeHtml(text: string): string {
  return text.replace(/<[^>]*>?|[^<]+/g, (part) => {
    if (!part.startsWith("<")) return escHtml(part);
    const m = /^<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:\s+[a-zA-Z-]+(?:\s*=\s*(?:"[^"]*"|'[^']*'))?)*)\s*(\/?)>$/.exec(part);
    if (!m || !ALLOWED_TAGS.has(m[2]!.toLowerCase())) return escHtml(part);
    const tag = m[2]!.toLowerCase();
    if (m[1]) return `</${tag}>`;
    const attrs: string[] = [];
    for (const a of m[3]!.matchAll(/([a-zA-Z-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'))?/g)) {
      const name = a[1]!.toLowerCase(); const val = a[2] ?? a[3] ?? "";
      if (!ALLOWED_ATTRS.has(name) || (name === "src" && !safeUrl(val))) continue;
      attrs.push(` ${name}="${escHtml(val).replace(/"/g, "&quot;")}"`);
    }
    return `<${tag}${attrs.join("")}${m[4] ? " /" : ""}>`;
  });
}
const safeMarked = new Marked({ gfm: true });
safeMarked.use({ renderer: {
  html: ({ text }: { text: string }) => sanitizeHtml(text),
  link({ href, tokens }: Tokens.Link) {
    const inner = this.parser.parseInline(tokens);
    return /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(href.trim()) ? `<a href="${escHtml(href).replace(/"/g, "&quot;")}">${inner}</a>` : inner;
  },
} });

export type GuideTocItem = { id: string; text: string; level: 2 | 3 };

const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/<[^>]+>/g, "").replace(/&[a-z#0-9]+;/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70) || "osa";

const textOf = (html: string) =>
  html.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim();

/** Compile trusted, repository-owned documents once during Vite's asset transform. */
export function compileGuide(raw: string, opts: { safe?: boolean } = {}) {
  const source = raw.match(/^source_url:\s*(\S+)/m)?.[1] ?? null;
  let markdown = raw.replace(/^---[\s\S]*?---\s*/, "");
  // The page already supplies the document title and source/download controls.
  markdown = markdown.replace(/^Source:.*\n\s*/, "");
  const title = raw.match(/^title:\s*"([^"]+)"/m)?.[1];
  const firstHeading = markdown.match(/^#{1,3} (.+)\n\s*/);
  if (firstHeading && firstHeading[1] === title) markdown = markdown.slice(firstHeading[0].length);
  markdown = markdown.replace(/^\*\*([^*\n]{1,110})\*\*\s*$/gm, "## $1");
  let html = (opts.safe ? safeMarked : marked).parse(markdown, { gfm: true, async: false }) as string;

  // Section anchors + table of contents.
  const toc: GuideTocItem[] = [];
  const used = new Map<string, number>();
  html = html.replace(/<h([234])>([\s\S]*?)<\/h\1>/g, (_m, lvl: string, inner: string) => {
    const text = textOf(inner);
    let id = slugify(text);
    const n = used.get(id) ?? 0;
    used.set(id, n + 1);
    if (n) id = `${id}-${n + 1}`;
    if (lvl !== "4" && text.length > 1) toc.push({ id, text, level: Number(lvl) as 2 | 3 });
    return `<h${lvl} id="${id}">${inner}</h${lvl}>`;
  });

  // Tables: optional "Table: caption" paragraph, empty header rows dropped, local scroll wrapper.
  html = html.replace(/(?:<p>Table:\s*([\s\S]*?)<\/p>\s*)?<table>([\s\S]*?)<\/table>/g, (_m, caption: string | undefined, body: string) => {
    let inner = body.replace(/<thead>\s*<tr>(?:\s*<th[^>]*>\s*<\/th>)+\s*<\/tr>\s*<\/thead>/, "");
    const label = caption ? textOf(caption) : "Tabel";
    if (caption) inner = `<caption>${caption}</caption>${inner}`;
    return `<div class="guide-table-scroll" role="region" tabindex="0" aria-label="${label.replace(/"/g, "&quot;")}"><table>${inner}</table></div>`;
  });

  // Figure/formula pointers back to the original PDF page.
  html = html.replace(/<blockquote>\s*<p>(<(?:strong|em)>[\s\S]*?)<\/p>\s*<\/blockquote>/g, (m, inner: string) =>
    /#page=\d+/.test(inner) ? `<aside class="guide-figref">${inner}</aside>` : m);

  return { html, source, toc };
}
