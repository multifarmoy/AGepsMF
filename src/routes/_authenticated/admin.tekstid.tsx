import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Search } from "lucide-react";
import {
  EDIT_LANGS, GROUP_CMS, GROUP_GUIDES, getEditableText, listEditablePages, revertEditableText, saveEditableText, searchContent, type EditLang,
} from "@/lib/content-editor.functions";
import { compileGuide } from "@/lib/guide-html";
import { CMS_LANG_LABEL } from "@/lib/cms";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ConfirmAction } from "@/components/admin/ConfirmAction";

const pagesOptions = queryOptions({ queryKey: ["editable-pages"], queryFn: () => listEditablePages() });

export const Route = createFileRoute("/_authenticated/admin/tekstid")({
  loader: ({ context }) => context.queryClient.ensureQueryData(pagesOptions),
  head: () => ({ meta: [{ title: "Tekstid — Estplast töölaud" }, { name: "description", content: "Edit page texts in every language." }, { property: "og:title", content: "Tekstid — Estplast töölaud" }, { property: "og:description", content: "Edit page texts in every language." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: TextsEditor,
});

function useDebounced<T>(v: T, ms = 350) {
  const [d, setD] = useState(v);
  useEffect(() => { const t = setTimeout(() => setD(v), ms); return () => clearTimeout(t); }, [v, ms]);
  return d;
}

function TextsEditor() {
  const { data: pages } = useSuspenseQuery(pagesOptions);
  const [q, setQ] = useState("");
  const dq = useDebounced(q.trim());
  const [key, setKey] = useState<string>("");
  const [lang, setLang] = useState<EditLang>("et");
  const page = pages.find((p) => p.key === key);

  const hits = useQuery({ queryKey: ["content-search", dq], queryFn: () => searchContent({ data: { q: dq } }), enabled: dq.length >= 2 });
  // Dropdown shows pages whose name or text contains the word; the open page always stays listed.
  const nameMatches = useMemo(() => {
    const n = dq.toLocaleLowerCase("et");
    if (!n) return pages;
    const inText = new Set((hits.data ?? []).map((h) => h.key));
    return pages.filter((p) => p.key === key || inText.has(p.key) || p.label.toLocaleLowerCase("et").includes(n));
  }, [pages, dq, hits.data, key]);

  const groups = [GROUP_GUIDES, GROUP_CMS].map((g) => ({ g, items: nameMatches.filter((p) => p.group === g) })).filter((x) => x.items.length);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl uppercase">Tekstid</h1>
        <p className="mt-1 text-muted-foreground">Vali leht, vali keel ja paranda teksti. Salvestatud muudatus on saidil kohe näha; „Taasta originaal” toob tagasi algse teksti.</p>
      </div>

      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <label className="relative block">
          <span className="sr-only">Otsi</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Otsi lehte või sõna tekstist…" className="pl-9" />
        </label>
        <Select value={key} onValueChange={(v) => setKey(v)}>
          <SelectTrigger aria-label="Leht"><SelectValue placeholder={`Vali leht (${nameMatches.length})`} /></SelectTrigger>
          <SelectContent>
            {groups.map(({ g, items }) => (
              <SelectGroup key={g}>
                <SelectLabel>{g}</SelectLabel>
                {items.map((p) => <SelectItem key={p.key} value={p.key}>{p.label}{p.edited.length ? " ✎" : ""}</SelectItem>)}
              </SelectGroup>
            ))}
          </SelectContent>
        </Select>
      </div>

      {dq.length >= 2 && (
        <section className="rounded-sm border-2 border-border bg-card p-4">
          <h2 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">Sõna „{dq}” tekstides {hits.data ? `· ${hits.data.reduce((s, h) => s + h.count, 0)} vastet` : ""}</h2>
          {hits.isLoading && <p className="mt-2 text-sm">Otsin…</p>}
          {hits.data?.length === 0 && <p className="mt-2 text-sm">Ei leidnud.</p>}
          <ul className="mt-3 max-h-80 space-y-2 overflow-y-auto">
            {hits.data?.map((h) => (
              <li key={`${h.key}-${h.lang}`}>
                <button type="button" className="w-full rounded-sm border border-border p-2 text-left hover:border-accent"
                  onClick={() => { setKey(h.key); if ((EDIT_LANGS as readonly string[]).includes(h.lang)) setLang(h.lang as EditLang); }}>
                  <span className="font-semibold">{h.label}</span> <span className="font-mono text-xs uppercase text-muted-foreground">{h.lang} · {h.count}× · {h.group}</span>
                  {h.snippets.map((s, i) => <span key={i} className="mt-1 block text-sm text-muted-foreground"><Highlight text={s} q={dq} /></span>)}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {page?.editorHref ? (
        <div className="rounded-sm border-2 border-border bg-card p-5">
          <p>See on töötajate tehtud leht; seda muudetakse lehtede redaktoris.</p>
          <Button asChild className="mt-3"><Link to="/admin/lehed/$id" params={{ id: page.key.slice(4) }}>Ava redaktoris</Link></Button>
        </div>
      ) : page ? (
        <GuideEditor key={`${page.key}-${lang}`} pageKey={page.key} lang={lang} setLang={setLang} langs={page.langs} edited={page.edited} highlight={dq} />
      ) : null}
    </div>
  );
}

function Highlight({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>;
  const parts = text.split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi"));
  return <>{parts.map((p, i) => (i % 2 ? <mark key={i} className="bg-accent/30 text-foreground">{p}</mark> : p))}</>;
}

function GuideEditor({ pageKey, lang, setLang, langs, edited, highlight }: { pageKey: string; lang: EditLang; setLang: (l: EditLang) => void; langs: EditLang[]; edited: EditLang[]; highlight: string }) {
  const qc = useQueryClient();
  const text = useQuery({ queryKey: ["editable-text", pageKey, lang], queryFn: () => getEditableText({ data: { key: pageKey, lang } }) });
  const [form, setForm] = useState<{ title: string; description: string; body: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(false);
  useEffect(() => { if (text.data) setForm(text.data.current); }, [text.data]);
  const html = useMemo(() => (preview && form ? compileGuide(form.body, { safe: true }).html : ""), [preview, form]);
  const slug = pageKey.slice(6);
  const dirty = !!form && !!text.data && JSON.stringify(form) !== JSON.stringify(text.data.current);
  const found = highlight.length >= 2 && form ? form.body.toLocaleLowerCase("et").split(highlight.toLocaleLowerCase("et")).length - 1 : 0;

  async function refresh() { await Promise.all([qc.invalidateQueries({ queryKey: ["editable-text", pageKey] }), qc.invalidateQueries({ queryKey: ["editable-pages"] }), qc.invalidateQueries({ queryKey: ["content-search"] })]); }
  async function save() {
    if (!form) return;
    setBusy(true);
    try { await saveEditableText({ data: { key: pageKey, lang, ...form } }); await refresh(); toast.success("Salvestatud — saidil näha"); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Salvestamine ebaõnnestus"); }
    finally { setBusy(false); }
  }
  async function revert() {
    setBusy(true);
    try { await revertEditableText({ data: { key: pageKey, lang } }); await refresh(); toast.success("Originaaltekst taastatud"); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Taastamine ebaõnnestus"); }
    finally { setBusy(false); }
  }

  return (
    <section className="space-y-4 rounded-sm border-2 border-border bg-card p-5">
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Keel">
        {EDIT_LANGS.map((l) => (
          <Button key={l} size="sm" role="tab" aria-selected={l === lang} variant={l === lang ? "default" : "outline"} onClick={() => setLang(l)}>
            {CMS_LANG_LABEL[l]}{edited.includes(l) ? " ✎" : !langs.includes(l) ? " (puudub)" : ""}
          </Button>
        ))}
        <a href={`${lang === "et" ? "" : `/${lang}`}/kasulikku/${slug}`} target="_blank" rel="noreferrer" className="ml-auto text-sm font-semibold text-accent hover:underline">Ava saidil ↗</a>
      </div>
      {text.isLoading || !form ? <p>Laen…</p> : (
        <>
          {!langs.includes(lang) && !text.data?.edited && <p className="text-sm text-muted-foreground">Selles keeles tõlget veel pole. Kirjuta tekst ja salvesta, siis ilmub see saidile.</p>}
          {lang === "lv" && <p className="text-sm text-muted-foreground">Läti keele tekst asendab saidil ingliskeelset varuteksti.</p>}
          <label className="block"><span className="text-sm font-semibold">Pealkiri</span><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
          <label className="block"><span className="text-sm font-semibold">Lühikirjeldus</span><Textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold">Tekst (Markdown){found ? ` · „${highlight}” ${found}×` : ""}</span>
              <Button size="sm" variant="outline" onClick={() => setPreview((p) => !p)}>{preview ? "Muuda" : "Eelvaade"}</Button>
            </div>
            {preview
              ? <article className="data-doc guide-article mt-2 max-h-[70vh] overflow-y-auto rounded-sm border border-border p-4" dangerouslySetInnerHTML={{ __html: html }} />
              : <Textarea className="mt-2 min-h-[60vh] font-mono text-sm" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={save} disabled={busy || !dirty || form.body.trim() === "" || form.title.trim().length < 2}>Salvesta</Button>
            {dirty && <Button variant="ghost" onClick={() => text.data && setForm(text.data.current)}>Tühista muudatused</Button>}
            {text.data?.edited && (
              <ConfirmAction trigger={<Button variant="outline" disabled={busy}>Taasta originaal</Button>} title="Taasta originaaltekst?"
                description="Salvestatud muudatus selles keeles kustutatakse ja saidil näidatakse jälle algset teksti." confirmLabel="Taasta" onConfirm={revert} />
            )}
            {text.data?.updatedAt && <span className="text-xs text-muted-foreground">Muudetud {new Date(text.data.updatedAt).toLocaleString("et-EE")}</span>}
          </div>
        </>
      )}
    </section>
  );
}
