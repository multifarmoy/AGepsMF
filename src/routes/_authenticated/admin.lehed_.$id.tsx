import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { queryOptions, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ConfirmAction } from "@/components/admin/ConfirmAction";
import { PageRowBuilder } from "@/components/admin/PageRowBuilder";
import { compressImage } from "@/lib/compress-image";
import { deleteCmsPage, getCmsPageAdmin, saveCmsPage } from "@/lib/cms.functions";
import {
  CMS_LANGS,
  CMS_LANG_LABEL,
  hasLang,
  renderCmsMarkdown,
  slugify,
  slugProblem,
  type CmsContent,
  type CmsLang,
  type CmsText,
} from "@/lib/cms";
import { hasSectionContent } from "@/lib/page-builder";

const pageQuery = (id: string) =>
  queryOptions({
    queryKey: ["cms-admin-page", id],
    queryFn: () => (id === "uus" ? Promise.resolve(null) : getCmsPageAdmin({ id })),
    staleTime: 0,
  });

export const Route = createFileRoute("/_authenticated/admin/lehed_/$id")({
  loader: ({ params, context }) => context.queryClient.ensureQueryData(pageQuery(params.id)),
  head: () => ({
    meta: [
      { title: "Lehe muutmine — Estplast töölaud" },
      { name: "description", content: "Edit a staff page." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: PageEditor,
});

const empty = (): CmsText => ({ title: "", lede: "", description: "", body: "", sections: [] });
const field = "mt-1 w-full rounded-sm border-2 border-border bg-background px-3 py-2 text-base";
const label = "text-xs font-bold uppercase tracking-widest text-muted-foreground";

function PageEditor() {
  const { id } = Route.useParams();
  const { data: saved } = useSuspenseQuery(pageQuery(id));
  const isNew = id === "uus";
  const qc = useQueryClient();
  const navigate = useNavigate();

  const [content, setContent] = useState<CmsContent>(() => saved?.content ?? { et: empty() });
  const [slug, setSlug] = useState(saved?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [published, setPublished] = useState(saved?.published ?? false);
  const [footer, setFooter] = useState(saved?.showInFooter ?? false);
  const [order, setOrder] = useState(saved?.sortOrder ?? 0);
  const [hero, setHero] = useState<string | null>(saved?.heroImage ?? null);
  const [tab, setTab] = useState<CmsLang>("et");
  const [editorMode, setEditorMode] = useState<"builder" | "markdown">(() =>
    saved?.content.et.body && !hasSectionContent(saved?.content.et.sections) ? "markdown" : "builder",
  );
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  const cur = content[tab] ?? empty();
  const set = (patch: Partial<CmsText>) => {
    setContent((c) => ({ ...c, [tab]: { ...(c[tab] ?? empty()), ...patch } }));
    if (tab === "et" && patch.title !== undefined && !slugTouched) setSlug(slugify(patch.title));
    setMsg(null);
  };
  const preview = useMemo(() => renderCmsMarkdown(cur.body), [cur.body]);
  const slugErr = slug ? slugProblem(slug) : null;

  function insert(before: string, after = "", placeholder = "") {
    const el = bodyRef.current;
    if (!el) return;
    const s = el.selectionStart;
    const e = el.selectionEnd;
    const sel = cur.body.slice(s, e) || placeholder;
    const next = cur.body.slice(0, s) + before + sel + after + cur.body.slice(e);
    set({ body: next });
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(s + before.length, s + before.length + sel.length);
    });
  }

  async function addImage(file: File | undefined) {
    if (!file) return;
    try {
      const url = await compressImage(file);
      const alt = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
      insert(`\n\n![${alt}](${url} "Pildi allkiri")\n\n`);
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    }
  }

  async function setHeroFile(file: File | undefined) {
    if (!file) return;
    try {
      setHero(await compressImage(file));
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    }
  }

  async function onSave() {
    const problem = slugProblem(slug);
    if (problem) return setMsg({ ok: false, text: problem });
    if (!hasLang(content, "et")) {
      return setMsg({ ok: false, text: "Eestikeelne pealkiri ja vähemalt üks rida või tekstilõik on kohustuslikud" });
    }
    const clean = { ...content } as CmsContent;
    for (const l of CMS_LANGS) {
      if (l !== "et" && clean[l] && !clean[l]!.title.trim() && !clean[l]!.body.trim() && !hasSectionContent(clean[l]!.sections)) {
        delete clean[l];
      }
    }
    setBusy(true);
    try {
      const res = await saveCmsPage({
        id: saved?.id,
        slug,
        published,
        showInFooter: footer,
        sortOrder: order,
        heroImage: hero,
        content: clean,
      });
      if (!res.ok) return setMsg({ ok: false, text: res.error });
      await qc.invalidateQueries({ queryKey: ["cms-admin"] });
      await qc.invalidateQueries({ queryKey: ["admin-overview"] });
      qc.removeQueries({ queryKey: ["cms-page"] });
      qc.removeQueries({ queryKey: ["cms-footer"] });
      setMsg({ ok: true, text: published ? "Salvestatud — leht on avalik" : "Salvestatud mustandina (pole avalik)" });
      if (isNew) navigate({ to: "/admin/lehed/$id", params: { id: res.id }, replace: true });
      else await qc.invalidateQueries({ queryKey: ["cms-admin-page", id] });
    } catch {
      setMsg({ ok: false, text: "Salvestamine ebaõnnestus — kontrolli välju (pildid kuni ~1 MB)" });
    } finally {
      setBusy(false);
    }
  }

  async function onDelete() {
    if (!saved) return;
    await deleteCmsPage({ id: saved.id });
    await qc.invalidateQueries({ queryKey: ["cms-admin"] });
    await qc.invalidateQueries({ queryKey: ["admin-overview"] });
    qc.removeQueries({ queryKey: ["cms-page"] });
    qc.removeQueries({ queryKey: ["cms-footer"] });
    navigate({ to: "/admin/lehed" });
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link to="/admin/lehed" className="text-sm font-semibold text-accent underline">
            ← Kõik lehed
          </Link>
          <h1 className="mt-2 font-display text-4xl uppercase">{isNew ? "Uus leht" : content.et.title || "Leht"}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {saved?.published && (
            <Button asChild variant="outline">
              <a href={`/${saved.slug}`} target="_blank" rel="noreferrer">
                Ava leht ↗
              </a>
            </Button>
          )}
          {saved && (
            <ConfirmAction
              trigger={
                <Button variant="outline" className="text-destructive">
                  Kustuta
                </Button>
              }
              title={`Kustutada leht „${content.et.title}”?`}
              description={`Aadress /${saved.slug} hakkab näitama „lehte ei leitud”. Seda ei saa tagasi võtta.`}
              onConfirm={onDelete}
            />
          )}
          <Button onClick={onSave} disabled={busy || !!slugErr}>
            {busy ? "Salvestan…" : "Salvesta"}
          </Button>
        </div>
      </div>

      {msg && (
        <p
          role="status"
          className={`rounded-sm border-2 px-4 py-2 font-semibold ${
            msg.ok ? "border-accent" : "border-destructive text-destructive"
          }`}
        >
          {msg.text}
        </p>
      )}

      <div className="grid gap-6 rounded-sm border-2 border-border p-4 md:grid-cols-2 lg:grid-cols-4">
        <label className="block lg:col-span-2">
          <span className={label}>Aadress</span>
          <div className="mt-1 flex items-center rounded-sm border-2 border-border bg-background">
            <span className="pl-3 font-mono text-sm text-muted-foreground">estplast.ee/</span>
            <input
              value={slug}
              onChange={(e) => {
                setSlug(e.target.value.toLowerCase());
                setSlugTouched(true);
                setMsg(null);
              }}
              className="w-full bg-transparent px-1 py-2 font-mono outline-none"
              placeholder="naiteks-kampaania"
            />
          </div>
          {slugErr && <span className="mt-1 block text-sm text-destructive">{slugErr}</span>}
        </label>
        <div className="space-y-3">
          <label className="flex items-center gap-3">
            <Switch checked={published} onCheckedChange={setPublished} />
            <span className="font-semibold">{published ? "Avalik" : "Mustand"}</span>
          </label>
          <label className="flex items-center gap-3">
            <Switch checked={footer} onCheckedChange={setFooter} />
            <span className="font-semibold">Näita jaluses</span>
          </label>
        </div>
        <label className="block">
          <span className={label}>Järjekord jaluses</span>
          <input
            type="number"
            min={0}
            max={999}
            value={order}
            onChange={(e) => setOrder(Number(e.target.value) || 0)}
            className={field}
          />
        </label>
        <div className="md:col-span-2 lg:col-span-4">
          <span className={label}>Päise foto (valikuline — ainult päris fotod)</span>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            {hero && <img src={hero} alt="" className="h-20 w-32 rounded-sm object-cover" />}
            <label className="cursor-pointer rounded-sm border-2 border-border px-3 py-2 text-sm font-semibold hover:border-accent">
              {hero ? "Vaheta fotot" : "Lae foto üles"}
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  void setHeroFile(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
            {hero && (
              <Button variant="ghost" size="sm" onClick={() => setHero(null)}>
                Eemalda foto
              </Button>
            )}
            <span className="text-sm text-muted-foreground">
              Ilma fotota saab leht heleda päise diagonaaljoontega.
            </span>
          </div>
        </div>
      </div>

      {/* Language Tabs: ET / EN / RU / LV */}
      <div role="tablist" aria-label="Keel" className="flex flex-wrap gap-1 border-b-2 border-border">
        {CMS_LANGS.map((l) => (
          <button
            key={l}
            role="tab"
            aria-selected={tab === l}
            onClick={() => setTab(l)}
            className={`-mb-0.5 border-b-2 px-4 py-2 text-sm font-bold ${
              tab === l ? "border-accent text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {CMS_LANG_LABEL[l]} {hasLang(content, l) ? "✓" : l === "et" ? "*" : ""}
          </button>
        ))}
      </div>
      {tab !== "et" && (
        <p className="text-sm text-muted-foreground">
          Tühjaks jäetud keeles näeb külastaja {tab === "lv" ? "inglise (või eesti)" : "eesti"}keelset teksti.
        </p>
      )}

      {/* Page Metadata for selected language */}
      <div className="grid gap-4 md:grid-cols-3">
        <label className="block">
          <span className={label}>Pealkiri{tab === "et" ? " *" : ""}</span>
          <input value={cur.title} onChange={(e) => set({ title: e.target.value })} maxLength={160} className={field} />
        </label>
        <label className="block">
          <span className={label}>Sissejuhatus (päises)</span>
          <input value={cur.lede} onChange={(e) => set({ lede: e.target.value })} maxLength={600} className={field} />
        </label>
        <label className="block">
          <span className={label}>Kirjeldus Google&apos;ile ({cur.description.length}/300)</span>
          <input
            value={cur.description}
            onChange={(e) => set({ description: e.target.value })}
            maxLength={300}
            className={field}
          />
        </label>
      </div>

      {/* Mode toggle: Constrained Row Builder vs Freeform Markdown */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
        <Button
          type="button"
          size="sm"
          variant={editorMode === "builder" ? "default" : "outline"}
          onClick={() => setEditorMode("builder")}
        >
          Reapõhine paigutus ({cur.sections?.length ?? 0} rida)
        </Button>
        <Button
          type="button"
          size="sm"
          variant={editorMode === "markdown" ? "default" : "outline"}
          onClick={() => setEditorMode("markdown")}
        >
          Lisatekst (Markdown)
        </Button>
      </div>

      {editorMode === "builder" ? (
        <PageRowBuilder
          rows={cur.sections ?? []}
          onChange={(next) => set({ sections: next })}
          pageTitle={cur.title}
          pageLede={cur.lede}
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <span className={label}>Lisatekst (Markdown)</span>
            <div className="mt-1 flex flex-wrap gap-1">
              <Tool onClick={() => insert("\n\n## ", "\n\n", "Vahepealkiri")}>Pealkiri</Tool>
              <Tool onClick={() => insert("\n\n### ", "\n\n", "Alapealkiri")}>Alapealkiri</Tool>
              <Tool onClick={() => insert("**", "**", "paks tekst")}>
                <b>Paks</b>
              </Tool>
              <Tool onClick={() => insert("\n\n- ", "\n- \n\n", "punkt")}>Loend</Tool>
              <Tool onClick={() => insert("[", "](https://)", "lingi tekst")}>Link</Tool>
              <Tool onClick={() => insert("\n\n| Veerg 1 | Veerg 2 |\n|---|---|\n| ", " | |\n\n", "väärtus")}>
                Tabel
              </Tool>
              <label className="cursor-pointer rounded-sm border border-border px-2.5 py-1 text-sm font-semibold hover:border-accent">
                Pilt
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    void addImage(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
            <textarea
              ref={bodyRef}
              value={cur.body}
              onChange={(e) => set({ body: e.target.value })}
              rows={20}
              className={`${field} font-mono text-sm`}
              placeholder={"## Vahepealkiri\n\nTavaline tekst. Tühi rida alustab uut lõiku."}
            />
          </div>
          <div>
            <span className={label}>Eelvaade</span>
            <div className="mt-1 rounded-sm border-2 border-dashed border-border p-5">
              <h2 className="font-display text-3xl uppercase leading-tight">{cur.title || "Pealkiri"}</h2>
              {cur.lede && <p className="mt-2 text-lg text-muted-foreground">{cur.lede}</p>}
              <article className="data-doc guide-article mt-6" dangerouslySetInnerHTML={{ __html: preview }} />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function Tool({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-sm border border-border px-2.5 py-1 text-sm font-semibold hover:border-accent"
    >
      {children}
    </button>
  );
}
