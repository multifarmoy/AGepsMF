import { seoMeta } from "@/lib/lang-path";
import { createFileRoute } from "@tanstack/react-router";
import { BRAND_SHARE_META } from "@/lib/share-image";
import { useRef, useState } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { PageHero } from "@/components/PageHero";
import { pickLang, useT } from "@/lib/i18n";
import { FactoryMap } from "@/components/FactoryMap";
import { useServerFn } from "@tanstack/react-start";
import { submitContactEnquiry } from "@/lib/contact.functions";
import { contactPageCopy } from "@/content/contact-page";
import { LinkedInIcon } from "@/components/LinkedInIcon";
import { LINKEDIN_COMPANY_URL } from "@/content/linkedin-posts";
import { fullName, teamCards, type CardSlug } from "@/content/team-cards";

export const Route = createFileRoute("/kontakt")({
  // ?kellele=kert|artis — coming from a business card, the message starts with that person's name.
  validateSearch: (s: Record<string, unknown>): { kellele?: CardSlug } =>
    s.kellele === "kert" || s.kellele === "artis" ? { kellele: s.kellele } : {},
  head: ({ match }) => ({
    meta: [
      ...seoMeta(match.context.lang, { et: ["Kontakt — Estplast Tootmine OÜ", "Võta ühendust Estplastiga: küsi pakkumist, nõu või tehnilist infot. Tehas Maardus, Tiigi 1."], en: ["Contact — Estplast Tootmine OÜ", "Contact Estplast for a quote, advice or technical information. Factory at Tiigi 1, Maardu."], ru: ["Контакты — Estplast Tootmine OÜ", "Свяжитесь с Estplast: запрос цены, консультация или техническая информация. Завод в Маарду, Tiigi 1."], lv: ["Kontakti — Estplast Tootmine OÜ", "Sazinieties ar Estplast: cenu pieprasījums, konsultācija vai tehniskā informācija. Rūpnīca Mārdu, Tiigi 1."] }),
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }, ...BRAND_SHARE_META,
    ],
  }),
  component: KontaktPage,
});

function KontaktPage() {
  const { lang, dictLang } = useT();
  const c = pickLang(contactPageCopy, lang, dictLang);
  const { kellele } = Route.useSearch();
  const to = kellele ? `${fullName(teamCards[kellele])}: ` : "";
  const submit = useServerFn(submitContactEnquiry);
  const id = useRef<string | null>(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: to, website: "" });
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  const [error, setError] = useState("");

  return (
    <SiteLayout>
      <PageHero variant="plain" eyebrow={c.eyebrow} title={c.title} lede={c.lede} />
      <section className="container-editorial py-12 md:py-16">
        <div className="grid gap-10 md:grid-cols-2">
          <div className="space-y-6">
            <div>
              <div className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{c.addressLabel}</div>
              <p className="mt-2 text-xl font-bold">Estplast Tootmine OÜ</p>
              <p className="text-lg">Tiigi 1, 74117 Maardu</p>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{c.phoneLabel}</div>
              <p className="mt-2 text-xl font-bold"><a className="hover:underline" href="tel:+3725100494">+372 510 0494</a></p>
              <p className="text-sm text-muted-foreground">Ferenc Traksler</p>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{c.emailLabel}</div>
              <p className="mt-2 text-xl font-bold"><a className="hover:underline" href="mailto:estplast@estplast.ee">estplast@estplast.ee</a></p>
            </div>
            <a
              href={LINKEDIN_COMPANY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-accent"
            >
              <LinkedInIcon className="h-4 w-4 text-accent" /> LinkedIn
            </a>
            <FactoryMap siteAccess />
          </div>

          <div className="rounded-sm border-2 border-border p-5 md:p-8">
            <h2 className="font-display text-2xl uppercase">{c.formTitle}</h2>
            {saved ? (
              <div role="status" className="mt-4">
                <p className="text-xl font-bold">{c.savedTitle}</p>
                <p className="mt-3">{c.savedBody}</p>
                <p className="mt-3 text-sm text-muted-foreground">{c.savedNote}</p>
                <p className="mt-2 break-all text-sm text-muted-foreground">{c.reference}: {saved}</p>
                <button
                  className="mt-5 h-12 w-full rounded-sm border-2 border-border font-bold uppercase"
                  onClick={() => { setSaved(null); setForm({ name: "", email: "", phone: "", message: "", website: "" }); id.current = null; }}
                >{c.newEnquiry}</button>
              </div>
            ) : (
              <form
                className="mt-4 space-y-3"
                onSubmit={async (event) => {
                  event.preventDefault();
                  if (busy) return;
                  setBusy(true);
                  setError("");
                  id.current ??= crypto.randomUUID();
                  try {
                    const result = await submit({ data: { id: id.current, ...form } });
                    setSaved(result.id);
                  } catch {
                    setError(c.error);
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                <label className="block text-sm font-semibold">{c.name} *
                  <input autoFocus required maxLength={200} autoComplete="name" value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    className="mt-1 h-12 w-full rounded-sm border-2 border-border bg-background px-3 text-base" />
                </label>
                <label className="block text-sm font-semibold">{c.email} *
                  <input required type="email" maxLength={254} autoComplete="email" value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    className="mt-1 h-12 w-full rounded-sm border-2 border-border bg-background px-3 text-base" />
                </label>
                <label className="block text-sm font-semibold">{c.phone}
                  <input type="tel" maxLength={200} autoComplete="tel" value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                    className="mt-1 h-12 w-full rounded-sm border-2 border-border bg-background px-3 text-base" />
                </label>
                <label className="block text-sm font-semibold">{c.message} *
                  <textarea required maxLength={3000} value={form.message}
                    onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                    className="mt-1 min-h-28 w-full rounded-sm border-2 border-border bg-background p-3 text-base" />
                </label>
                <label className="hidden" aria-hidden="true">Website
                  <input tabIndex={-1} autoComplete="off" value={form.website}
                    onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))} />
                </label>
                <p className="text-xs text-muted-foreground">{c.privacy} <a className="underline" href="/privaatsuspoliitika" target="_blank" rel="noreferrer">{c.privacyLink}</a></p>
                {error && <p role="alert" className="font-bold">{error}</p>}
                <button type="submit" disabled={busy}
                  className="h-14 w-full rounded-sm border-2 border-primary bg-primary font-bold uppercase text-primary-foreground disabled:opacity-60">
                  {busy ? c.sending : c.submit}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
