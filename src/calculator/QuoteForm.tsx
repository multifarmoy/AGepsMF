import { useRef, useState } from "react";
import { Button } from "./controls";
import type { QuoteRequest, SubmitQuote } from "./quote";

export function QuoteForm({ submit, calculation, summary, source = "calculator", productSlug, onClose }: {
  submit?: SubmitQuote;
  calculation: Record<string, unknown>;
  summary: string;
  source?: QuoteRequest["source"];
  productSlug?: string;
  onClose: () => void;
}) {
  const id = useRef<string | null>(null);
  const [contact, setContact] = useState({ name: "", email: "", phone: "", town: "", note: "", website: "" });
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  const [error, setError] = useState("");
  return <div role="dialog" aria-modal="true" aria-labelledby="quote-title" className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/50 p-2 sm:items-center" onKeyDown={(e) => { if (e.key === "Escape" && !busy) onClose(); }}>
    <section className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-sm bg-background p-5 text-foreground">
      <h2 id="quote-title" className="mb-3 text-2xl font-black uppercase">Hinnapäring</h2>
      {saved ? <div role="status"><p className="text-xl font-bold">Päring on salvestatud.</p><p className="mt-3">Müügimeeskond vaatab üle sinu valitud materjalid ja arvutuse ning võtab ühendust sisestatud e-posti või telefoni kaudu, et täpsustada koguseid, tarnet ja pakkumist.</p><p className="mt-3 text-sm text-muted-foreground">Arvutus on hinnanguline. Päringu saatmine ei ole tellimus ega kinnitatud hinnapakkumine.</p><p className="mt-2 break-all text-sm text-muted-foreground">Viide: {saved}</p><Button className="mt-5 w-full" onClick={onClose}>Sulge</Button></div> : <form onSubmit={async (event) => {
        event.preventDefault();
        if (!submit || busy) return;
        setBusy(true); setError("");
        id.current ??= crypto.randomUUID();
        try { const result = await submit({ id: id.current, ...contact, source, productSlug, calculation, summary }); setSaved(result.id); }
        catch { setError("Päringu salvestamine ebaõnnestus. Proovi uuesti; sinu andmed on alles."); }
        finally { setBusy(false); }
      }}>
        <details className="mb-4 border-b border-border pb-3"><summary className="cursor-pointer font-bold">Arvutuse kokkuvõte</summary><pre className="mt-3 whitespace-pre-wrap break-words bg-muted p-3 text-sm">{summary}</pre></details>
        <div className="space-y-3">
          {(["name", "email", "phone", "town"] as const).map((key) => <label key={key} className="block text-sm font-semibold">{{ name: "Nimi / ettevõte", email: "E-post", phone: "Telefon", town: "Tarnekoht" }[key]}{(key === "name" || key === "email") && " *"}<input autoFocus={key === "name"} required={key === "name" || key === "email"} type={key === "email" ? "email" : key === "phone" ? "tel" : "text"} maxLength={key === "email" ? 254 : 200} autoComplete={{ name: "name", email: "email", phone: "tel", town: "address-level2" }[key]} value={contact[key]} onChange={(e) => setContact((c) => ({ ...c, [key]: e.target.value }))} className="mt-1 h-12 w-full rounded-sm border-2 border-border bg-background px-3 text-base" /></label>)}
          <label className="block text-sm font-semibold">Lisainfo<textarea maxLength={3000} value={contact.note} onChange={(e) => setContact((c) => ({ ...c, note: e.target.value }))} className="mt-1 min-h-20 w-full rounded-sm border-2 border-border bg-background p-3 text-base" /></label>
          <label className="hidden" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={contact.website} onChange={(e) => setContact((c) => ({ ...c, website: e.target.value }))} /></label>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Kontaktandmeid ja arvutust kasutatakse hinnapäringule vastamiseks. <a className="underline" href="/privaatsuspoliitika" target="_blank" rel="noreferrer">Privaatsuspoliitika</a></p>
        {!submit && <p className="mt-3 text-sm" role="status">Päringute vastuvõtt pole selles versioonis ühendatud.</p>}
        {error && <p role="alert" className="mt-3 font-bold">{error}</p>}
        <div className="mt-4 grid gap-2 sm:grid-cols-2"><Button type="submit" disabled={!submit || busy} className="h-14 border-primary bg-primary uppercase text-primary-foreground">{busy ? "Salvestan…" : "Saada hinnapäring"}</Button><Button disabled={busy} onClick={onClose}>Sulge</Button></div>
      </form>}
    </section>
  </div>;
}