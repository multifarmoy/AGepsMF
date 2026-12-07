import { createFileRoute, Link } from "@tanstack/react-router";
import { BRAND_SHARE_META } from "@/lib/share-image";
import { useState } from "react";
import { EtOnlyNotice } from "@/components/EtOnlyNotice";
import { SiteLayout } from "@/components/SiteLayout";
import { PageHero, heroButton } from "@/components/PageHero";
import { CAMPAIGN_GROUPS, packageDiscount, type GroupId } from "@/lib/campaign";
import { saveQuoteRequest } from "@/lib/quotes.functions";

export const Route = createFileRoute("/sooja-maja-pakett")({
  head: () => ({
    meta: [
      { title: "Sooja maja pakett −10% — Estplast sügiskampaania" },
      { name: "description", content: "Telli soojustus vähemalt kolmele ehitusosale korraga ja saa −10% paketisoodustus. Lõpeta remont enne talve." },
      { property: "og:title", content: "Sooja maja pakett −10% — Estplast" },
      { property: "og:description", content: "Vundament, sein, katus või põrand — vali 3 gruppi ja saa −10%." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }, ...BRAND_SHARE_META,
    ],
  }),
  component: CampaignPage,
});

const eur = (n: number) => n.toLocaleString("et-EE", { style: "currency", currency: "EUR" });
const SALES = [
  { name: "Ferenc Traksler", phone: "+372 510 0494" },
  { name: "Kert Prants", phone: "+372 520 0681" },
];

function CampaignPage() {
  const [selected, setSelected] = useState<GroupId[]>([]);
  const [products, setProducts] = useState<Partial<Record<GroupId, string>>>({});
  const [amounts, setAmounts] = useState<Partial<Record<GroupId, number>>>({});
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [savedId, setSavedId] = useState("");
  const calc = packageDiscount(amounts, selected);

  const toggle = (id: GroupId) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setSending(true); setError("");
    const groups = CAMPAIGN_GROUPS.filter((g) => selected.includes(g.id)).map((g) => ({
      group: g.title,
      product: g.products.find((p) => p.slug === products[g.id])?.name ?? g.products[0].name,
      estimate: amounts[g.id] ?? 0,
    }));
    const summary = [
      "Sooja maja pakett (sügiskampaania)",
      ...groups.map((g) => `${g.group}: ${g.product}${g.estimate ? ` — hinnang ${eur(g.estimate)}` : ""}`),
      `Paketisoodustus: ${calc.active ? "aktiivne −10%" : `pole aktiivne (vaja veel ${calc.missing} gruppi)`}`,
      calc.subtotal ? `Kliendi hinnang ${eur(calc.subtotal)} → ${eur(calc.total)}` : "",
    ].filter(Boolean).join("\n");
    try {
      const id = crypto.randomUUID();
      await saveQuoteRequest({ data: {
        id, source: "campaign", name: String(f.get("name")), email: String(f.get("email")),
        phone: String(f.get("phone") ?? ""), town: String(f.get("town") ?? ""), note: String(f.get("note") ?? ""),
        website: String(f.get("website") ?? ""), calculation: { campaign: "sooja-maja-pakett", groups, ...calc }, summary,
      } });
      setSavedId(id);
    } catch { setError("Päringut ei õnnestunud salvestada. Proovi uuesti või helista müügile."); }
    finally { setSending(false); }
  }

  return (
    <SiteLayout>
      <PageHero
        variant="photo"
        above={<p className="inline-block rounded-sm bg-sky px-3 py-1 text-sm font-bold uppercase tracking-wide text-sky-foreground">Sügispuhkuse hinnasoodustused</p>}
        title={<>Lõpeta remont enne talve<span className="mt-4 block text-[0.6em] leading-tight">Sooja maja pakett −10%</span></>}
        lede={<>Telli soojustus vähemalt <strong>kolmele ehitusosale korraga</strong> — näiteks vundament + sein + katus või katus + põrand + vundament — ja saa paketisoodustus −10%.</>}
        image={{ src: "/images/hero/maja-soojustatud.jpg", alt: "Soojustatud ridaelamu", position: "70% center" }}
        fitChars={10}
        actions={<a href="#pakett" className={heroButton("photo")}>Koosta pakett →</a>}
      />

      <section id="pakett" className="container-editorial py-12 md:py-16">
        <EtOnlyNotice className="mb-8 max-w-3xl" />
        <h2 className="font-display text-[clamp(1.6rem,5.2vw,3.75rem)] uppercase break-words">1. Vali grupid</h2>
        <div className={`mt-6 rounded-sm border-2 p-4 text-lg font-bold ${calc.active ? "border-accent bg-accent text-accent-foreground" : "border-sky-deep bg-sky text-sky-foreground"}`} aria-live="polite">
          {calc.active ? "Sooja maja pakett aktiivne: −10% rakendatud!" : `Vali veel ${calc.missing} ${calc.missing === 1 ? "grupp" : "gruppi"}, et lukustada −10% paketisoodustus.`}
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {CAMPAIGN_GROUPS.map((g) => {
            const on = selected.includes(g.id);
            return (
              <div key={g.id} className={`rounded-sm border-2 p-5 transition-colors ${on ? "border-accent" : "border-border"}`}>
                <label className="flex cursor-pointer items-center gap-3 text-2xl font-bold">
                  <input type="checkbox" className="h-7 w-7 accent-[var(--accent)]" checked={on} onChange={() => toggle(g.id)} />
                  {g.title}
                </label>
                {on && (
                  <div className="mt-4 grid gap-3">
                    <label className="text-base font-semibold">Toode
                      <select className="mt-1 block h-12 w-full rounded-sm border border-border bg-background px-3" value={products[g.id] ?? g.products[0].slug} onChange={(e) => setProducts((p) => ({ ...p, [g.id]: e.target.value }))}>
                        {g.products.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
                      </select>
                    </label>
                    <Link to="/products/$slug" params={{ slug: products[g.id] ?? g.products[0].slug }} className="text-base font-semibold text-accent underline">Vaata tehnilisi andmeid</Link>
                    <label className="text-base font-semibold">Materjali hinnanguline summa (€)
                      <input type="number" min={0} inputMode="decimal" className="mt-1 block h-12 w-full rounded-sm border border-border bg-background px-3 text-lg" value={amounts[g.id] ?? ""} onChange={(e) => setAmounts((a) => ({ ...a, [g.id]: Number(e.target.value) || 0 }))} />
                    </label>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="border-y border-border bg-secondary">
        <div className="container-editorial py-12 md:py-16">
          <h2 className="font-display text-[clamp(1.6rem,5.2vw,3.75rem)] uppercase break-words">2. Soodustuse kalkulaator</h2>
          <dl className="mt-6 grid gap-4 text-xl sm:grid-cols-3">
            <div className="rounded-sm border-2 border-border bg-background p-5"><dt className="font-semibold">Summa</dt><dd className="mt-1 font-display text-4xl">{eur(calc.subtotal)}</dd></div>
            <div className="rounded-sm border-2 border-border bg-background p-5"><dt className="font-semibold">Soodustus −10%</dt><dd className="mt-1 font-display text-4xl text-accent">−{eur(calc.discount)}</dd></div>
            <div className="rounded-sm border-2 border-accent bg-background p-5"><dt className="font-semibold">Pakett kokku</dt><dd className="mt-1 font-display text-4xl">{eur(calc.total)}</dd></div>
          </dl>
          <p className="mt-4 text-base">Sisesta oma hinnanguline materjalisumma või jäta tühjaks — müük arvutab täpse hinna pakkumises.</p>
        </div>
      </section>

      <section className="container-editorial grid gap-10 py-12 md:grid-cols-12 md:py-16">
        <div className="min-w-0 md:col-span-7">
          <h2 className="font-display text-[clamp(1.6rem,5.2vw,3.75rem)] uppercase break-words">3. Küsi paketi&shy;pakkumist</h2>
          {savedId ? (
            <div className="mt-6 rounded-sm border-2 border-accent p-6 text-lg" role="status">
              <p className="text-2xl font-bold">Päring on salvestatud.</p>
              <p className="mt-2 break-all text-base">Viide: {savedId}</p>
              <p className="mt-3">Müügitiim vaatab valitud grupid üle ja võtab ühendust e-posti või telefoni teel. Summa on hinnang, mitte tellimus ega kinnitatud hind.</p>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-6 grid gap-4 text-lg">
              <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
              {[["name", "Nimi", "text", true], ["email", "E-post", "email", true], ["phone", "Telefon", "tel", false], ["town", "Tarnekoht", "text", false]].map(([n, l, t, r]) => (
                <label key={n as string} className="font-semibold">{l as string}{r ? " *" : ""}
                  <input name={n as string} type={t as string} required={r as boolean} className="mt-1 block h-14 w-full rounded-sm border-2 border-border bg-background px-3" />
                </label>
              ))}
              <label className="font-semibold">Lisainfo<textarea name="note" rows={3} className="mt-1 block w-full rounded-sm border-2 border-border bg-background p-3" /></label>
              <p className="text-base">Valitud grupid: <strong>{selected.length ? CAMPAIGN_GROUPS.filter((g) => selected.includes(g.id)).map((g) => g.title).join(", ") : "pole valitud"}</strong></p>
              {error && <p className="font-semibold text-destructive" role="alert">{error}</p>}
              <button disabled={sending || selected.length === 0} className="h-16 rounded-sm bg-accent text-lg font-bold uppercase text-accent-foreground hover:opacity-90 disabled:opacity-50">{sending ? "Saadan…" : "Saada päring →"}</button>
            </form>
          )}
        </div>
        <aside className="min-w-0 md:col-span-5">
          <div className="rounded-sm border-2 border-sky-deep bg-sky p-6 text-sky-foreground">
            <p className="font-display text-3xl uppercase">Helista kohe</p>
            {SALES.map((s) => (
              <a key={s.phone} href={`tel:${s.phone.replace(/\s/g, "")}`} className="mt-4 block rounded-sm bg-background p-4 text-foreground">
                <span className="block text-lg font-bold">{s.name}</span><span className="text-2xl font-bold text-accent">{s.phone}</span>
              </a>
            ))}
          </div>
        </aside>
      </section>
    </SiteLayout>
  );
}
