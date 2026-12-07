import { useEffect, useState } from "react";
import { rememberLang, useT } from "@/lib/i18n";
import { ShareCardButton } from "@/components/ShareCardButton";
import { Mail, MessageCircle } from "lucide-react";
import { LinkedInIcon } from "@/components/LinkedInIcon";
import { CARD_NAV, COMPANY_LINKEDIN, cardHref, SITE_LANGS, cardUrl, fullName, whatsappHref, initialCardLang, telHref, type CardLang, type TeamCard } from "@/content/team-cards";

/**
 * Salesperson landing page from the approved mockups: own slim header with a "Menüü" button,
 * full-bleed portrait, two buttons, a one-line footer and a green side menu.
 */
export function ContactCard({ card }: { card: TeamCard }) {
  const { dictLang } = useT();
  const [own, setOwn] = useState<CardLang | null>(null);
  const [open, setOpen] = useState(false);
  const lang = own ?? initialCardLang(card, dictLang);
  const t = card.text[lang]!;
  const pick = (l: CardLang) => {
    setOwn(l);
    if (SITE_LANGS.includes(l) || l === "lv") rememberLang(l);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [open]);

  const quote = card.quote === "email"
    ? <a href={`mailto:${card.email}?subject=${encodeURIComponent(t.quote)}`} className={primaryBtn}>{t.quote}</a>
    : <a href={cardHref(lang, `/kontakt?kellele=${encodeURIComponent(card.slug)}`)} className={primaryBtn}>{t.quote}</a>;

  const langs = (
    <div className="flex items-center gap-1">
      {card.langs.map((l, i) => (
        <span key={l} className="inline-flex items-center gap-1">
          <button onClick={() => pick(l)} aria-pressed={lang === l} className={lang === l ? "text-band-foreground" : "text-band-foreground/55 hover:text-band-foreground"}>{l.toUpperCase()}</button>
          {i < card.langs.length - 1 && <span aria-hidden className="text-band-foreground/40">/</span>}
        </span>
      ))}
    </div>
  );

  return (
    <div lang={lang} className="flex min-h-svh flex-col bg-band text-band-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background text-foreground">
        <div className="container-editorial flex h-[4.5rem] items-center justify-between gap-2 min-[380px]:gap-4">
          <a href={cardHref(lang, "/")} className="flex min-w-0 items-center gap-2" aria-label="Estplast">
            <img src="/favicon.png" alt="" width={36} height={36} className="h-8 w-8 shrink-0 min-[380px]:h-9 min-[380px]:w-9" />
            <span className="font-display text-lg tracking-tight min-[380px]:text-xl">ESTPLAST<span className="text-accent">.</span></span>
          </a>
          <div className="flex shrink-0 items-center gap-2">
          <ShareCardButton url={cardUrl(card)} title={`${fullName(card)} — Estplast`} label={t.share} copied={t.copied}
            className="h-11 w-10 border border-border text-foreground/70 hover:border-accent hover:text-accent" />
          <button onClick={() => setOpen(true)} aria-label={t.menu} aria-expanded={open} aria-controls="card-menu"
            className="inline-flex h-11 items-center gap-2 rounded-sm border-2 border-accent px-3 sm:gap-2.5 sm:px-3.5 text-xs font-bold uppercase tracking-[0.2em] text-accent hover:bg-accent/10">
            <span aria-hidden className="flex flex-col gap-[4px]"><span className="h-0.5 w-5 bg-current" /><span className="h-0.5 w-5 bg-current" /><span className="h-0.5 w-5 bg-current" /></span>
            <span className="hidden min-[400px]:inline">{t.menu}</span>
          </button>
          </div>
        </div>
      </header>

      <main className="relative isolate flex flex-1 flex-col overflow-hidden">
        {/* Phone & small tablet: the portrait is the whole screen, darkening to green behind the text. */}
        <img src={card.photo} alt={fullName(card)} width={738} height={845}
          className="absolute inset-x-0 top-0 -z-10 h-auto w-full md:hidden" />
        <div aria-hidden className="absolute inset-x-0 top-0 -z-10 aspect-[738/845] w-full bg-gradient-to-b from-transparent from-45% via-band/70 via-75% to-band md:hidden" />

        <p className="mx-auto mt-5 rounded-sm bg-band px-4 md:border md:border-band-foreground/30 py-2 text-center text-[0.7rem] font-bold uppercase tracking-[0.2em] shadow-lg md:mt-10 md:text-xs">{t.badge}</p>

        <div className="container-editorial mt-auto grid gap-12 pb-8 pt-[70vw] md:my-auto md:grid-cols-12 md:items-center md:py-12">
          <div className="md:col-span-7 md:order-1 [text-shadow:0_1px_14px_rgb(0_0_0/0.45)] md:[text-shadow:none]">
            <p className="text-xs font-bold uppercase tracking-[0.25em] opacity-90 md:text-sm">{t.eyebrow}</p>
            <h1 className="mt-2 font-display text-6xl leading-none sm:text-7xl lg:text-8xl">{card.firstName}</h1>
            <p className="mt-3 text-base font-semibold opacity-90 sm:text-lg md:text-xl">{fullName(card)} · {t.title}</p>
            {/* Phones are for calling: the intro would cover the face, so it shows from tablet up. */}
            <p className="mt-3 hidden max-w-xl text-base leading-relaxed md:block md:text-lg">{t.intro}</p>
            <div className="mt-6 flex flex-wrap gap-2.5 [text-shadow:none] sm:gap-3">
              {quote}
              <a href={telHref(card.phone)} className="inline-flex h-14 items-center rounded-sm border-2 border-band-foreground px-5 text-[0.95rem] sm:px-6 sm:text-base font-bold hover:bg-band-foreground/10">
                {t.call}<span className="ml-2 hidden font-semibold opacity-85 sm:inline">{card.phone}</span>
              </a>
            </div>
            {/* Tablet & desktop only: e-mail and social links (phones keep just the two buttons). */}
            <ul className="mt-6 hidden flex-wrap items-center gap-x-6 gap-y-3 text-base font-semibold md:flex [text-shadow:none]">
              <li><a href={`mailto:${card.email}`} className="inline-flex items-center gap-2 hover:underline"><Mail className="h-5 w-5 opacity-80" aria-hidden />{card.email}</a></li>
              <li><a href={card.linkedin ?? COMPANY_LINKEDIN} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:underline"><LinkedInIcon className="h-5 w-5 opacity-80" />{card.linkedin ? "LinkedIn" : "Estplast LinkedIn"}</a></li>
              {card.whatsapp && <li><a href={whatsappHref(card.phone)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:underline"><MessageCircle className="h-5 w-5 opacity-80" aria-hidden />WhatsApp</a></li>}
            </ul>
          </div>
          {/* Tablet & desktop: portrait beside the text, with a soft green glow. */}
          <figure className="relative hidden md:order-2 md:col-span-5 md:block">
            <div aria-hidden className="absolute -inset-10 rounded-full bg-band-foreground/10 blur-3xl" />
            <img src={card.photo} alt={fullName(card)} width={738} height={845}
              className="relative w-full rounded-sm object-cover shadow-2xl ring-1 ring-band-foreground/20" />
          </figure>
        </div>
      </main>

      <footer className="border-t border-band-foreground/15 bg-band">
        <div className="container-editorial flex h-12 items-center justify-between gap-4 text-xs font-bold uppercase tracking-[0.2em]">
          {langs}
          <a href={cardHref(lang, "/")} className="hover:underline">{t.place}</a>
        </div>
      </footer>

      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={t.menu} id="card-menu">
          <button aria-label={t.close} onClick={() => setOpen(false)} className="absolute inset-0 bg-background/40 backdrop-blur-sm" />
          <nav className="absolute inset-y-0 right-0 flex w-[82%] max-w-sm flex-col bg-band px-6 pb-6 pt-6 text-band-foreground shadow-2xl animate-in slide-in-from-right duration-200">
            <div className="flex items-start gap-3 border-b border-band-foreground/20 pb-5">
              <img src={card.photo} alt="" width={56} height={56} className="h-14 w-14 rounded-sm object-cover object-top" />
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg leading-tight break-words">{fullName(card)}</p>
                <p className="mt-1 text-xs font-bold uppercase leading-snug tracking-[0.18em] opacity-80 break-words">{t.role}</p>
              </div>
              <button autoFocus onClick={() => setOpen(false)} aria-label={t.close}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-band-foreground/50 text-xl">✕</button>
            </div>
            <ul className="flex flex-1 flex-col justify-evenly">
              {t.nav.map((label, i) => (
                <li key={CARD_NAV[i]} className="border-b border-band-foreground/20">
                  <a href={cardHref(lang, CARD_NAV[i])} className="flex items-center justify-between py-3 text-xl font-bold hover:opacity-80">
                    {label}<span aria-hidden className="text-sm opacity-60">›</span>
                  </a>
                </li>
              ))}
            </ul>
            <div className="pt-5 text-xs font-bold uppercase tracking-[0.2em]">{langs}</div>
          </nav>
        </div>
      )}
    </div>
  );
}

const primaryBtn = "inline-flex h-14 items-center rounded-sm bg-band-foreground px-5 text-[0.95rem] sm:px-6 sm:text-base font-bold text-band hover:opacity-90";
