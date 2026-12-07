import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { canEditHero, getHeroConfig, saveHeroConfig } from "@/lib/hero.functions";
import { clampSeconds, type HeroConfig, type HeroMode, type HeroSlide } from "@/lib/hero";
import { DEFAULT_HERO, HeroSlideshow, heroQuery } from "@/components/HeroSlideshow";
import { Button } from "@/components/ui/button";
import { HeroGallery } from "@/components/HeroGallery";
import { ConfirmAction } from "@/components/admin/ConfirmAction";

export const Route = createFileRoute("/_authenticated/admin/hero")({
  head: () => ({ meta: [{ title: "Avalehe slaidid — Estplast admin" }, { name: "description", content: "Staff hero slideshow settings." }, { property: "og:title", content: "Avalehe slaidid — Estplast" }, { property: "og:description", content: "Staff hero slideshow settings." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: HeroAdmin,
});

const field = "mt-1 w-full rounded-sm border-2 border-border bg-background px-3 py-2 text-base";

/** Shrinks an image in the browser to a JPEG of about 300 KB. */
async function compress(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  let side = 1920;
  for (let pass = 0; pass < 4; pass++, side = Math.round(side * 0.8)) {
    const sc = Math.min(1, side / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * sc); c.height = Math.round(bmp.height * sc);
    const ctx = c.getContext("2d")!; ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(bmp, 0, 0, c.width, c.height);
    for (const q of [0.85, 0.75, 0.65, 0.55]) {
      const url = c.toDataURL("image/jpeg", q);
      if (url.length * 0.75 <= 320_000) return url;
    }
  }
  throw new Error("Pilt jäi liiga suureks");
}

function HeroAdmin() {
  const check = useServerFn(canEditHero);
  const save = useServerFn(saveHeroConfig);
  const qc = useQueryClient();
  const [state, setState] = useState<"loading" | "signedout" | "denied" | "ok">("loading");
  const [cfg, setCfg] = useState<HeroConfig>(DEFAULT_HERO);
  const [videoUrl, setVideoUrl] = useState("");
  const [msg, setMsg] = useState("");
  const [undo, setUndo] = useState<{ slide: HeroSlide; index: number } | null>(null);
  const [galleryOpen, setGalleryOpen] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) return setState("signedout");
      const r = await check().catch(() => ({ allowed: false }));
      if (!r.allowed) return setState("denied");
      const saved = await getHeroConfig();
      if (saved) setCfg(saved);
      setState("ok");
    })();
  }, [check]);

  if (state === "loading") return <Shell><p>Laen…</p></Shell>;
  if (state === "signedout") return <Shell><p>Logi sisse töötaja kontoga.</p><Link to="/auth" className="mt-4 inline-block font-bold text-accent underline">Logi sisse →</Link></Shell>;
  if (state === "denied") return <Shell><p>Sul pole õigust avalehe slaide muuta.</p></Shell>;

  const update = (i: number, patch: Partial<HeroSlide>) => setCfg((c) => ({ ...c, slides: c.slides.map((s, j) => (j === i ? { ...s, ...patch } : s)) }));
  const move = (i: number, d: number) => setCfg((c) => { const s = [...c.slides]; const j = i + d; if (j < 0 || j >= s.length) return c; [s[i], s[j]] = [s[j], s[i]]; return { ...c, slides: s }; });
  const visibleCount = cfg.slides.filter((s) => !s.hidden).length;
  const setAllHidden = (hidden: boolean) => setCfg((c) => ({ ...c, slides: c.slides.map((s) => ({ ...s, hidden })) }));
  const remove = (i: number) => {
    const slide = cfg.slides[i];
    setCfg((c) => ({ ...c, slides: c.slides.filter((_, j) => j !== i), singleIndex: 0 }));
    setUndo({ slide, index: i });
    setMsg(`Slaid ${i + 1} kustutati nimekirjast. Avaleht muutub alles pärast „Salvesta“.`);
  };
  const restore = () => {
    if (!undo) return;
    setCfg((c) => { const s = [...c.slides]; s.splice(Math.min(undo.index, s.length), 0, undo.slide); return { ...c, slides: s }; });
    setUndo(null);
    setMsg("Kustutatud slaid taastati.");
  };

  async function onFiles(files: FileList | null) {
    if (!files) return;
    setMsg("Pakin pilte…");
    try {
      const urls = await Promise.all([...files].filter((f) => f.type.startsWith("image/")).map(compress));
      setCfg((c) => ({ ...c, slides: [...c.slides, ...urls.map((url) => ({ type: "image" as const, url }))] }));
      setMsg(`${urls.length} pilti lisatud (salvesta muudatused).`);
    } catch (e) { setMsg((e as Error).message); }
  }

  async function onSave() {
    setMsg("Salvestan…");
    try {
      await save({ data: { ...cfg, seconds: clampSeconds(cfg.seconds) } });
      await qc.invalidateQueries({ queryKey: heroQuery.queryKey });
      setMsg("Salvestatud — avaleht kasutab nüüd neid slaide.");
    } catch { setMsg("Salvestamine ebaõnnestus."); }
  }

  return (
    <Shell>
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <fieldset className="grid gap-4 rounded-sm border-2 border-border p-4 sm:grid-cols-3">
            <legend className="px-2 font-bold">Esitusviis</legend>
            <label className="text-sm font-semibold">Režiim
              <select className={field} value={cfg.mode} onChange={(e) => setCfg({ ...cfg, mode: e.target.value as HeroMode })}>
                <option value="slideshow">Järjest</option><option value="shuffle">Segamini</option><option value="single">Üks pilt</option>
              </select>
            </label>
            <label className="text-sm font-semibold">Sekundit pildi kohta
              <input type="number" min={1} max={60} step={0.5} className={field} value={cfg.seconds} onChange={(e) => setCfg({ ...cfg, seconds: Number(e.target.value) })} />
            </label>
            {cfg.mode === "single" && (
              <label className="text-sm font-semibold">Näidatav slaid
                <select className={field} value={cfg.singleIndex} onChange={(e) => setCfg({ ...cfg, singleIndex: Number(e.target.value) })}>
                  {cfg.slides.map((s, i) => s.hidden ? null : <option key={i} value={i}>Slaid {i + 1}</option>)}
                </select>
              </label>
            )}
          </fieldset>

          <div className="flex flex-wrap items-end gap-3 rounded-sm border-2 border-dashed border-border p-4">
            <div className="flex w-full flex-wrap gap-2">
              <label className="inline-flex h-10 cursor-pointer items-center rounded-md bg-primary px-4 text-sm font-bold text-primary-foreground hover:bg-primary/90">
                Laadi üles pilte
                <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} />
              </label>
              <Button variant="outline" onClick={() => setGalleryOpen(true)}>Vali galeriist</Button>
            </div>
            <label className="min-w-64 flex-1 text-sm font-semibold">Video aadress (https://…mp4)
              <input className={field} value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="https://…/video.mp4" />
            </label>
            <Button variant="outline" disabled={!/^https:\/\//.test(videoUrl)} onClick={() => { setCfg((c) => ({ ...c, slides: [...c.slides, { type: "video", url: videoUrl }] })); setVideoUrl(""); }}>Lisa video</Button>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="font-bold">Avalehel nähtav: {visibleCount} / {cfg.slides.length}</span>
            <Button size="sm" variant="outline" onClick={() => setAllHidden(false)}>Märgi kõik</Button>
            <Button size="sm" variant="outline" onClick={() => setAllHidden(true)}>Eemalda kõik märked</Button>
            {undo && <Button size="sm" variant="secondary" onClick={restore}>↶ Taasta kustutatud slaid</Button>}
          </div>

          <ol className="space-y-4">
            {cfg.slides.map((s, i) => (
              <li key={i} className={`grid gap-3 rounded-sm border-2 p-3 sm:grid-cols-[140px_1fr] ${s.hidden ? "border-dashed border-border opacity-60" : "border-border"}`}>
                <div className="relative aspect-video overflow-hidden rounded-sm bg-muted">
                  {s.type === "video" ? <video src={s.url} muted className="h-full w-full object-cover" /> : <img src={s.url} alt="" className="h-full w-full object-cover" />}
                  {s.hidden && <span className="absolute inset-x-0 bottom-0 bg-background/90 py-0.5 text-center text-xs font-bold">Peidetud</span>}
                </div>
                <div className="grid gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
                    <label className="inline-flex cursor-pointer items-center gap-2">
                      <input type="checkbox" className="h-5 w-5 accent-accent" checked={!s.hidden} onChange={(e) => update(i, { hidden: !e.target.checked })} aria-label={`Slaid ${i + 1} nähtav avalehel`} />
                      Nähtav
                    </label>
                    · Slaid {i + 1} · {s.type === "video" ? "video" : "pilt"}
                    <span className="ml-auto flex gap-1">
                      <Button size="sm" variant="outline" onClick={() => move(i, -1)} aria-label="Üles">↑</Button>
                      <Button size="sm" variant="outline" onClick={() => move(i, 1)} aria-label="Alla">↓</Button>
                      <ConfirmAction
                        trigger={<Button size="sm" variant="destructive">Kustuta</Button>}
                        title={`Kustutada slaid ${i + 1}?`}
                        description="Slaid eemaldatakse nimekirjast. Kui soovid seda ainult avalehelt ära võtta, eemalda selle asemel linnuke „Nähtav“."
                        confirmLabel="Kustuta slaid"
                        onConfirm={() => remove(i)}
                      >
                        <div className="aspect-video w-full overflow-hidden rounded-sm bg-muted">
                          {s.type === "video" ? <video src={s.url} muted className="h-full w-full object-cover" /> : <img src={s.url} alt="" className="h-full w-full object-cover" />}
                        </div>
                      </ConfirmAction>
                    </span>
                  </div>
                  <input className={field} placeholder="Väike pealkiri (valikuline)" value={s.eyebrow ?? ""} onChange={(e) => update(i, { eyebrow: e.target.value })} />
                  <input className={field} placeholder="Pealkiri (valikuline)" value={s.headline ?? ""} onChange={(e) => update(i, { headline: e.target.value })} />
                  <input className={field} placeholder="Alapealkiri / pildi kirjeldus" value={s.title ?? ""} onChange={(e) => update(i, { title: e.target.value })} />
                </div>
              </li>
            ))}
          </ol>
        </div>
        <aside className="lg:col-span-5">
          <div className="sticky top-24 space-y-4">
            <h2 className="font-display text-2xl uppercase">Eelvaade</h2>
            <HeroSlideshow config={cfg} />
            <div className="flex flex-wrap gap-2">
              <Button onClick={onSave} disabled={!visibleCount}>Salvesta</Button>
              <Button variant="outline" onClick={() => setCfg(DEFAULT_HERO)}>Taasta vaikimisi</Button>
            </div>
            {!visibleCount && <p className="font-semibold text-destructive">Märgi vähemalt üks slaid nähtavaks.</p>}
            {msg && <p role="status" className="font-semibold">{msg}</p>}
          </div>
        </aside>
      </div>
      <HeroGallery open={galleryOpen} onOpenChange={setGalleryOpen} inUse={new Set(cfg.slides.map((s) => s.url))}
        onAdd={(urls) => { setCfg((c) => ({ ...c, slides: [...c.slides, ...urls.map((url) => ({ type: "image" as const, url }))] })); setMsg(`${urls.length} pilti galeriist lisatud (salvesta muudatused).`); }} />
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <section>
      <h1 className="mb-6 font-display text-4xl uppercase">Avalehe slaidid</h1>
      {children}
    </section>
  );
}
