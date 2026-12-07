import { useState } from "react";
import { Button } from "@/components/ui/button";
import { saveProductQuote } from "@/lib/quotes.functions";

export function ProductQuoteForm({
  productSlug,
  productName,
  summary,
  onClose,
}: {
  productSlug: string;
  productName: string;
  summary: string;
  onClose: () => void;
}) {
  const [contact, setContact] = useState({
    name: "",
    email: "",
    phone: "",
    town: "",
    note: `Soovin hinnapakkumist tootele: ${productName}\nKogus / paksus: `,
    website: "",
  });
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  const [error, setError] = useState("");

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quote-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/50 p-2 sm:items-center"
      onKeyDown={(e) => {
        if (e.key === "Escape" && !busy) onClose();
      }}
    >
      <section className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-sm border-2 border-border bg-background p-5 text-foreground shadow-xl">
        <h2 id="quote-title" className="mb-1 font-display text-2xl uppercase">
          Hinnapäring
        </h2>
        <p className="mb-4 text-sm font-semibold text-accent">{productName}</p>

        {saved ? (
          <div role="status">
            <p className="text-xl font-bold">Päring on salvestatud.</p>
            <p className="mt-3">
              Müügimeeskond vaatab üle sinu päringu tootele <strong>{productName}</strong> ning võtab ühendust
              sisestatud e-posti või telefoni kaudu, et täpsustada koguseid, tarnet ja pakkumist.
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              Päringu saatmine ei ole tellimus ega siduv hinnapakkumine.
            </p>
            <p className="mt-2 break-all text-sm text-muted-foreground">Viide: {saved}</p>
            <Button className="mt-5 w-full" onClick={onClose}>
              Sulge
            </Button>
          </div>
        ) : (
          <form
            onSubmit={async (event) => {
              event.preventDefault();
              if (busy) return;
              setBusy(true);
              setError("");
              try {
                const result = await saveProductQuote({
                  name: contact.name,
                  email: contact.email,
                  phone: contact.phone,
                  town: contact.town,
                  note: contact.note,
                  website: contact.website,
                  productSlug,
                  productName,
                  summary,
                });
                setSaved(result.id);
              } catch {
                setError("Päringu salvestamine ebaõnnestus. Proovi uuesti; sinu andmed on alles.");
              } finally {
                setBusy(false);
              }
            }}
          >
            <details className="mb-4 border-b border-border pb-3">
              <summary className="cursor-pointer text-sm font-bold">Toote andmed</summary>
              <pre className="mt-2 whitespace-pre-wrap break-words rounded-sm bg-muted p-3 text-xs">{summary}</pre>
            </details>

            <div className="space-y-3">
              {(["name", "email", "phone", "town"] as const).map((key) => (
                <label key={key} className="block text-sm font-semibold">
                  {{ name: "Nimi / ettevõte", email: "E-post", phone: "Telefon", town: "Tarnekoht" }[key]}
                  {(key === "name" || key === "email") && " *"}
                  <input
                    autoFocus={key === "name"}
                    required={key === "name" || key === "email"}
                    type={key === "email" ? "email" : key === "phone" ? "tel" : "text"}
                    maxLength={key === "email" ? 254 : 200}
                    autoComplete={{ name: "name", email: "email", phone: "tel", town: "address-level2" }[key]}
                    value={contact[key]}
                    onChange={(e) => setContact((c) => ({ ...c, [key]: e.target.value }))}
                    className="mt-1 h-12 w-full rounded-sm border-2 border-border bg-background px-3 text-base"
                  />
                </label>
              ))}

              <label className="block text-sm font-semibold">
                Lisainfo / kogus
                <textarea
                  maxLength={3000}
                  value={contact.note}
                  onChange={(e) => setContact((c) => ({ ...c, note: e.target.value }))}
                  className="mt-1 min-h-24 w-full rounded-sm border-2 border-border bg-background p-3 text-base"
                />
              </label>

              <label className="hidden" aria-hidden="true">
                Website
                <input
                  tabIndex={-1}
                  autoComplete="off"
                  value={contact.website}
                  onChange={(e) => setContact((c) => ({ ...c, website: e.target.value }))}
                />
              </label>
            </div>

            <p className="mt-3 text-xs text-muted-foreground">
              Kontaktandmeid kasutatakse hinnapäringule vastamiseks.{" "}
              <a className="underline" href="/privaatsuspoliitika" target="_blank" rel="noreferrer">
                Privaatsuspoliitika
              </a>
            </p>
            {error && (
              <p role="alert" className="mt-3 font-bold text-destructive">
                {error}
              </p>
            )}
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <Button type="submit" disabled={busy} className="h-12 font-bold uppercase">
                {busy ? "Salvestan…" : "Saada hinnapäring"}
              </Button>
              <Button type="button" variant="outline" disabled={busy} className="h-12" onClick={onClose}>
                Sulge
              </Button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
