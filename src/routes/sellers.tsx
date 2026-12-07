import { seoMeta } from "@/lib/lang-path";
import { createFileRoute } from "@tanstack/react-router";
import { BRAND_SHARE_META } from "@/lib/share-image";
import { useState } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { useT, useTr } from "@/lib/i18n";
import { PageHero } from "@/components/PageHero";
import { FactoryMap } from "@/components/FactoryMap";
import { Link } from "@tanstack/react-router";
import { cardList, cardUrl, telHref, type TeamCard } from "@/content/team-cards";
import { ShareCardButton } from "@/components/ShareCardButton";

export const Route = createFileRoute("/sellers")({
  head: ({ match }) => ({
    meta: [
      ...seoMeta(match.context.lang, { et: ["Kontakt — Estplast", "Estplast Tootmine OÜ — Tiigi 1, Maardu. Müük Eestis ja Lätis."], en: ["Contact — Estplast", "Estplast Tootmine OÜ — Tiigi 1, Maardu. Sales in Estonia and Latvia."], ru: ["Контакты — Estplast", "Estplast Tootmine OÜ — Tiigi 1, Маарду. Продажи в Эстонии и Латвии."], lv: ["Kontakti — Estplast", "Estplast Tootmine OÜ — Tiigi 1, Mārdu. Pārdošana Igaunijā un Latvijā."] }),
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }, ...BRAND_SHARE_META,
    ],
  }),
  component: SellersPage,
});

function SellersPage() {
  const { t } = useT();
  const [sent, setSent] = useState(false);

  return (
    <SiteLayout>
      <PageHero
        variant="photo"
        eyebrow={t.sellersPage.eyebrow}
        title={t.sellersPage.title}
        lede={t.sellersPage.lede}
        image={{ src: "/images/hero/maja-soojustatud.jpg", alt: "Soojustatud ridaelamu", position: "70% center" }}
      />

      {/* CONTACTS */}
      <section className="border-b border-border bg-accent/5">
        <div className="container-editorial py-20">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-3">
              <div className="text-sm uppercase tracking-[0.2em] text-accent font-semibold">
                {t.sellersPage.contacts.title}
              </div>
              <h2 className="mt-4 font-display text-3xl uppercase leading-[0.95] md:text-4xl">Estplast Tootmine OÜ</h2>
              <address className="mt-6 not-italic text-lg md:text-xl text-foreground">
                <div className="font-medium">{t.sellersPage.contacts.address}</div>
                <a className="mt-3 inline-block text-accent hover:underline font-semibold" href={`mailto:${t.sellersPage.contacts.general}`}>
                  {t.sellersPage.contacts.general}
                </a>
              </address>
              <FactoryMap className="mt-8" />
            </div>
            <div className="min-w-0 lg:col-span-9">
              <div className="divide-y-2 divide-border border-t-2 border-border">
                {t.sellersPage.contacts.items.map((c) => {
                  const card = cardList.find((k) => k.email === c.email);
                  if (card) return <BusinessCard key={c.email} card={card} role={c.role} name={c.name} />;
                  const hasPhone = c.phone.trim().length > 0;
                  return (
                  <div key={c.email} className="my-4 grid grid-cols-1 gap-x-6 gap-y-2 rounded-sm border-2 border-border bg-background p-4 shadow-sm sm:grid-cols-2 sm:p-5 xl:grid-cols-12 xl:gap-4">
                    <div className="text-sm md:text-base uppercase tracking-widest text-accent font-bold sm:col-span-2 xl:col-span-3">
                      {c.role}
                    </div>
                    <div className="text-lg md:text-xl font-semibold sm:col-span-2 xl:col-span-3">{c.name}</div>
                    {hasPhone && <a className="text-lg md:text-xl font-semibold xl:col-span-3 hover:text-accent whitespace-nowrap" href={telHref(c.phone)}>{c.phone}</a>}
                    <a className={`text-base md:text-lg hover:text-accent break-all ${hasPhone ? "xl:col-span-3" : "xl:col-span-6"}`} href={`mailto:${c.email}`}>
                      {c.email}
                    </a>
                  </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section className="border-b border-border">
        <div className="container-editorial grid grid-cols-[minmax(0,1fr)] gap-12 py-20 md:grid-cols-12">
          <div className="min-w-0 md:col-span-4">
            <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              {t.sellersPage.about.title}
            </div>
          </div>
          <div className="min-w-0 md:col-span-8">
            <p className="font-display text-[clamp(1.25rem,6.5vw,1.5rem)] leading-snug break-words md:text-3xl">
              {t.sellersPage.about.body}
            </p>
          </div>
        </div>
      </section>

      {/* FORM */}
      <section>
        <div className="container-editorial py-20">
          <div className="mx-auto max-w-2xl">
            <h2 className="font-display text-[clamp(1.8rem,9vw,2.25rem)] uppercase leading-[0.95] break-words md:text-5xl">{t.sellersPage.form.title}</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
              className="mt-10 space-y-6"
            >
              <Field label={t.sellersPage.form.name}>
                <input required type="text" className="form-input" />
              </Field>
              <Field label={t.sellersPage.form.email}>
                <input required type="email" className="form-input" />
              </Field>
              <Field label={t.sellersPage.form.message}>
                <textarea required rows={5} className="form-input resize-none" />
              </Field>
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs text-muted-foreground">{t.sellersPage.form.note}</p>
                <button
                  type="submit"
                  className="inline-flex rounded-sm bg-accent px-6 py-3 text-sm font-medium text-accent-foreground hover:opacity-90"
                >
                  {sent ? "✓" : t.sellersPage.form.submit}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      <style>{`
        .form-input {
          width: 100%;
          background: transparent;
          border: none;
          border-bottom: 1px solid var(--border);
          padding: 0.75rem 0;
          font-size: 1rem;
          color: var(--foreground);
          outline: none;
          transition: border-color 0.2s;
        }
        .form-input:focus { border-color: var(--accent); }
      `}</style>
    </SiteLayout>
  );
}

/**
 * A salesperson with a personal landing page shows as a business card: the whole card opens
 * that page (where calling and the quote are one tap away), so nothing dials or mails from here.
 */
function BusinessCard({ card, role, name }: { card: TeamCard; role: string; name: string }) {
  const tr = useTr();
  return (
    <div className="relative py-4">
      <Link to={`/${card.slug}` as "/kert"}
        className="group flex flex-col items-start gap-3 rounded-sm border-2 border-border bg-background p-4 pr-14 shadow-sm transition hover:-translate-y-0.5 hover:border-accent hover:shadow-lg min-[390px]:flex-row min-[390px]:items-center min-[390px]:gap-4 sm:gap-6 sm:p-5 sm:pr-16">
        <img src={card.photo} alt="" width={80} height={96} loading="lazy"
          className="h-20 w-16 shrink-0 rounded-sm object-cover object-[50%_15%] sm:h-24 sm:w-20" />
        <div className="grid w-full min-w-0 flex-1 gap-1 min-[390px]:w-auto xl:grid-cols-12 xl:items-center xl:gap-4">
          <div className="text-sm uppercase tracking-widest text-accent font-bold xl:col-span-3">{role}</div>
          <div className="text-lg font-semibold md:text-xl xl:col-span-3">{name}</div>
          <div className="font-semibold whitespace-nowrap md:text-lg xl:col-span-3">{card.phone}</div>
          <div className="break-all text-muted-foreground xl:col-span-3">{card.email}</div>
          <div className="mt-1 whitespace-nowrap text-xs font-bold uppercase tracking-[0.18em] text-accent xl:col-span-12 xl:mt-0">
            {tr({ et: "Ava visiitkaart", en: "Open business card", ru: "Открыть визитку", lv: "Atvērt vizītkarti" })}<span aria-hidden className="ml-1 inline-block transition group-hover:translate-x-1">›</span>
          </div>
        </div>
      </Link>
      <ShareCardButton url={cardUrl(card)} title={`${name} — Estplast`}
        label={tr({ et: "Jaga kontakti", en: "Share contact", ru: "Поделиться контактом", lv: "Dalīties ar kontaktu" })}
        copied={tr({ et: "Link kopeeritud", en: "Link copied", ru: "Ссылка скопирована", lv: "Saite nokopēta" })}
        className="absolute right-3 top-7 h-9 w-9 border border-border bg-background text-foreground/70 hover:border-accent hover:text-accent" />
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-widest text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}
