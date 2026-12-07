import { Link } from "@tanstack/react-router";
import { queryOptions, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { createQuickPost, shareQuickPostToLinkedIn, listMyQuickPosts, setQuickPostPublished } from "@/lib/quick-posts.functions";
import { getFacebookStatus, shareQuickPostToFacebook } from "@/lib/facebook.functions";
import { newsLabels, type NewsTag } from "@/content/news";
import { Button } from "@/components/ui/button";

export const postsOptions = queryOptions({ queryKey: ["quick-posts"], queryFn: () => listMyQuickPosts(), staleTime: 0 });
export const facebookStatusOptions = queryOptions({ queryKey: ["facebook-status"], queryFn: () => getFacebookStatus(), staleTime: 30_000 });

const TARGET_BYTES = 300_000;

/** Shrink a dropped photo in the browser to a JPEG of about 300 KB (max 1600 px side). */
async function compress(file: File): Promise<{ url: string; bytes: number; original: number }> {
  if (!file.type.startsWith("image/")) throw new Error("not image");
  const bmp = await createImageBitmap(file);
  let side = 1600;
  for (let pass = 0; pass < 4; pass++, side = Math.round(side * 0.8)) {
    const scale = Math.min(1, side / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
    const ctx = c.getContext("2d")!; ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(bmp, 0, 0, c.width, c.height);
    for (const q of [0.85, 0.75, 0.65, 0.55, 0.45]) {
      const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", q));
      if (blob && blob.size <= TARGET_BYTES) {
        const url = await new Promise<string>((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result as string); fr.readAsDataURL(blob); });
        return { url, bytes: blob.size, original: file.size };
      }
    }
  }
  throw new Error("too big");
}

const kb = (n: number) => `${Math.round(n / 1024)} KB`;
const field = "mt-1 w-full rounded-sm border-2 border-border bg-background px-3 text-lg";

export function QuickPostPanel() {
  const { data } = useSuspenseQuery(postsOptions);
  const fb = useQuery(facebookStatusOptions);
  const qc = useQueryClient();
  const create = useServerFn(createQuickPost);
  const toggle = useServerFn(setQuickPostPublished);
  const shareLi = useServerFn(shareQuickPostToLinkedIn);
  const shareFb = useServerFn(shareQuickPostToFacebook);
  const [toLinkedIn, setToLinkedIn] = useState(false);
  const [toFacebook, setToFacebook] = useState(false);
  const [drag, setDrag] = useState(false); const [sizeInfo, setSizeInfo] = useState("");
  const [title, setTitle] = useState(""); const [tag, setTag] = useState<NewsTag>("uudis");
  const [body, setBody] = useState(""); const [link, setLink] = useState(""); const [image, setImage] = useState("");
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState("");
  const tags = newsLabels.et.tags;
  const fbReady = fb.data?.configured === true;

  async function takeFile(f?: File | null) {
    if (!f) return; setSizeInfo("Pakin…");
    try { const r = await compress(f); setImage(r.url); setSizeInfo(`${kb(r.original)} → ${kb(r.bytes)}`); }
    catch { setSizeInfo(""); setMsg("Fotot ei saanud lugeda."); }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg("");
    try {
      const r = await create({ data: { title, tag, body, link, image } });
      setTitle(""); setBody(""); setLink(""); setImage("");
      let note = `Avaldatud: /uudised/${r.slug}`;
      if (toLinkedIn) {
        const li = await shareLi({ data: { slug: r.slug } }).catch(() => ({ ok: false as const, error: "ühendus ebaõnnestus" }));
        note += li.ok ? " · LinkedInis jagatud" : ` · LinkedIn: ${li.error}`;
      }
      if (toFacebook) {
        const f = await shareFb({ data: { slug: r.slug } }).catch(() => ({ ok: false as const, error: "ühendus ebaõnnestus" }));
        note += f.ok ? " · Facebookis jagatud" : ` · Facebook: ${f.error}`;
      }
      setMsg(note); setSizeInfo("");
      await qc.invalidateQueries({ queryKey: ["quick-posts"] });
    } catch { setMsg("Salvestamine ebaõnnestus. Kontrolli välju."); } finally { setBusy(false); }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
      <form onSubmit={submit} className="space-y-5">
        <label className="block font-semibold">Pealkiri<input required minLength={3} maxLength={160} value={title} onChange={(e) => setTitle(e.target.value)} className={`${field} h-12`} /></label>
        <label className="block font-semibold">Kategooria<select value={tag} onChange={(e) => setTag(e.target.value as NewsTag)} className={`${field} h-12`}>{(Object.keys(tags) as NewsTag[]).map((t) => <option key={t} value={t}>{tags[t]}</option>)}</select></label>
        <div className="font-semibold" onPaste={(e) => takeFile(e.clipboardData.files?.[0])}>Foto
          <label
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); takeFile(e.dataTransfer.files?.[0]); }}
            className={`mt-1 flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-sm border-2 border-dashed p-4 text-center ${drag ? "border-accent bg-accent/10" : "border-border"}`}
          >
            <span className="text-lg">Lohista foto siia, kleebi või vali fail</span>
            <span className="text-sm font-normal text-muted-foreground">Pakitakse automaatselt ~300 KB-ni</span>
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => takeFile(e.target.files?.[0])} />
          </label>
          {sizeInfo && <p className="mt-1 text-sm font-normal text-muted-foreground">{sizeInfo}</p>}
          <input placeholder="…või kleebi https:// pildi link" value={image.startsWith("data:") ? "" : image} onChange={(e) => setImage(e.target.value)} className={`${field} mt-2 h-12`} />
        </div>
        <label className="block font-semibold">Sisu <span className="font-normal text-muted-foreground">(tühi rida = uus lõik; esimene lõik on kokkuvõte)</span><textarea required rows={8} maxLength={8000} value={body} onChange={(e) => setBody(e.target.value)} className={`${field} py-2`} /></label>
        <label className="block font-semibold">Link (valikuline)<input type="url" value={link} onChange={(e) => setLink(e.target.value)} className={`${field} h-12`} /></label>
        <fieldset className="space-y-3 rounded-sm border-2 border-border p-4">
          <legend className="px-2 text-sm font-bold uppercase tracking-widest text-muted-foreground">Jaga ka</legend>
          <label className="flex items-center gap-3 font-semibold"><input type="checkbox" checked={toLinkedIn} onChange={(e) => setToLinkedIn(e.target.checked)} className="h-5 w-5" />Jaga LinkedInis</label>
          <label className="flex flex-wrap items-center gap-3 font-semibold">
            <input type="checkbox" checked={toFacebook} onChange={(e) => setToFacebook(e.target.checked)} className="h-5 w-5" />Jaga Facebookis
            {fb.data && !fbReady && <span className="text-sm font-normal text-muted-foreground">— võti lisamata, <Link to="/admin/seaded" className="text-accent underline">lisa Seadetes</Link></span>}
            {fb.data?.configured && <span className="text-sm font-normal text-muted-foreground">— leht {fb.data.pageId}</span>}
          </label>
        </fieldset>
        <Button type="submit" disabled={busy} className="h-12 px-8 text-base">{busy ? "Salvestan…" : "Avalda"}</Button>
        {msg && <p role="status" className="font-semibold">{msg}</p>}
      </form>
      <aside>
        <p className="mb-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">Eelvaade</p>
        <div className="flex flex-col overflow-hidden rounded-sm border-2 border-border bg-card">
          {image ? <div className="aspect-[16/10] overflow-hidden border-b-2 border-border bg-muted"><img src={image} alt="" className="h-full w-full object-cover" /></div> : <div className="aspect-[16/10] border-b-2 border-border dashed-bg-strong opacity-70" />}
          <div className="p-6"><span className="bg-accent px-2 py-1 text-xs font-bold uppercase tracking-widest text-accent-foreground">{tags[tag]}</span>
            <h2 className="mt-4 font-display text-2xl leading-tight">{title || "Pealkiri"}</h2>
            <p className="mt-3 text-base text-muted-foreground">{(body.split(/\n\s*\n/)[0] || "Kokkuvõte").slice(0, 200)}</p></div>
        </div>
        <h2 className="mt-8 font-bold">Varasemad</h2>
        <ul className="mt-2 space-y-2">{data.posts.map((p) => <li key={p.id} className="flex items-center justify-between gap-2 border-b border-border py-2 text-sm">
          <Link to="/uudised/$slug" params={{ slug: p.slug }} className="min-w-0 truncate underline">{p.title}</Link>
          <button className="shrink-0 font-semibold text-accent" onClick={async () => { await toggle({ data: { id: p.id, published: !p.published } }); await qc.invalidateQueries({ queryKey: ["quick-posts"] }); }}>{p.published ? "Peida" : "Avalda"}</button>
        </li>)}</ul>
      </aside>
    </div>
  );
}
