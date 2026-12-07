import { Link, useLocation, type LinkProps } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, House } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { HEADER_TRIAL_ENABLED } from "@/components/navigation-trial";
import { Wayfinding } from "@/components/Wayfinding";
import { isLvPath, pickLang, useT, useTr } from "@/lib/i18n";
import { listFooterPages } from "@/lib/cms.functions";
import { nextTheme, useTheme, type Theme } from "@/lib/theme";
import { LinkedInIcon } from "@/components/LinkedInIcon";
import { LINKEDIN_COMPANY_URL } from "@/content/linkedin-posts";
import type { Lang } from "@/content/content";
import { factoryNav } from "@/content/factory";
import estplastLogo from "@/assets/estplast-logo-fullwidth.png.asset.json";

function LangToggle() {
  const { lang, setLang } = useT();
  const langs: Lang[] = ["et", "ru", "lv", "en"];
  const built: Lang[] = ["et", "ru", "lv", "en"];
  return (
    <div className="inline-flex items-center gap-0.5 text-sm font-bold uppercase tracking-widest">
      {langs.map((l, i) => (
        <span key={l} className="inline-flex items-center">
          <button
            onClick={() => built.includes(l) && setLang(l)}
            className={`px-1.5 py-1 transition-colors ${
              lang === l
                ? "text-foreground"
                : built.includes(l)
                  ? "text-muted-foreground hover:text-foreground"
                  : "cursor-default text-muted-foreground/40"
            }`}
            aria-pressed={lang === l}
            aria-label={built.includes(l) ? l.toUpperCase() : `${l.toUpperCase()} (coming soon)`}
          >
            {l.toUpperCase()}
          </button>
          {i < langs.length - 1 && <span className="text-border">/</span>}
        </span>
      ))}
    </div>
  );
}

const LANG_NAME: Record<Lang, string> = { et: "Eesti", lv: "Latviešu", ru: "Русский", en: "English", fi: "Suomi" };

function LangDropdown() {
  const { lang, setLang } = useT();
  const langs: Lang[] = ["et", "ru", "lv", "en"];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Language: ${LANG_NAME[lang]}`}
        className="inline-flex h-9 items-center gap-1 rounded-sm border border-border px-2.5 text-sm font-bold uppercase tracking-widest hover:bg-muted"
      >
        {lang.toUpperCase()} <span aria-hidden className="text-xs">▾</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[9rem]">
        {langs.map((l) => (
          <DropdownMenuItem key={l} onSelect={() => setLang(l)} className={lang === l ? "font-bold" : ""}>
            <span className="w-7 text-xs font-bold uppercase tracking-widest text-muted-foreground">{l}</span>
            {LANG_NAME[l]}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const THEME_NAME: Record<Theme, string> = { light: "Light", dark: "Dark green", carbon: "Carbon" };

function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const next = nextTheme(theme);
  return (
    <button
      onClick={toggle}
      aria-label={`Theme: ${THEME_NAME[theme]}. Switch to ${THEME_NAME[next]}`}
      title={`${THEME_NAME[theme]} → ${THEME_NAME[next]}`}
      className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-border text-base hover:bg-muted"
    >
      {theme === "light" ? "☾" : theme === "dark" ? "◐" : "☀"}
    </button>
  );
}

// Always-visible way back to the front page: the nav is hidden below xl, and on
// tools/guides pages the browser "back" button was the only other option.
function HomeLink() {
  const tr = useTr();
  const label = tr({ et: "Avaleht", en: "Home", ru: "Главная", lv: "Sākums" });
  return (
    <Link
      to="/"
      aria-label={label}
      title={label}
      className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-border text-foreground/85 hover:bg-muted hover:text-accent"
    >
      <House size={18} aria-hidden />
    </Link>
  );
}

// Main-menu "Tooted" dropdown — always three lines in this order: EPS, XPS, Warmotech.
const PRODUCTS_MENU_LINKS = ["/products", "/tooted/finnfoam", "/warmotech"] as const;

const ABOUT_MENU_LINKS = ["/factory", "/sellers"] as const;

// Main-menu "Tööriistad" dropdown: comparison, envelope calculator, Warmotech project optimator (quick version stays on /warmotech).
const TOOLS_MENU_LINKS = ["/vordlus", "/kalkulaator", "/warmotech/optimaator"] as const;
const TOOLS_MENU_HASHES = [undefined, undefined, undefined] as const;
type MenuItems = { label: string; items: { label: string; desc: string }[] };
const toolsNav: Record<"et" | "en" | "ru" | "lv", MenuItems> = {
  et: { label: "Tööriistad", items: [
    { label: "Võrdlus", desc: "Võrdle EPS plaate ja soojuskadu" },
    { label: "Kalkulaator", desc: "Maja soojustuse hinnang" },
    { label: "Optimaator", desc: "Warmotechi profiilid ja kinnitused" },
  ] },
  en: { label: "Tools", items: [
    { label: "Comparison", desc: "Compare EPS boards and heat loss" },
    { label: "Calculator", desc: "House insulation estimate" },
    { label: "Optimator", desc: "Warmotech profiles and fixings" },
  ] },
  ru: { label: "Инструменты", items: [
    { label: "Сравнение", desc: "Сравните плиты EPS и теплопотери" },
    { label: "Калькулятор", desc: "Оценка утепления дома" },
    { label: "Оптиматор", desc: "Профили и крепёж Warmotech" },
  ] },
  lv: { label: "Rīki", items: [
    { label: "Salīdzinājums", desc: "Salīdziniet EPS plātnes un siltuma zudumus" },
    { label: "Kalkulators", desc: "Mājas siltināšanas aprēķins" },
    { label: "Optimators", desc: "Warmotech profili un stiprinājumi" },
  ] },
};

function ToolsMenu() {
  const { lang: visitor, dictLang } = useT();
  const m = pickLang(toolsNav, visitor, dictLang);
  return <NavDropdown label={m.label} links={TOOLS_MENU_LINKS} hashes={TOOLS_MENU_HASHES} items={m.items} />;
}

function ProductsMenu() {
  const { t } = useT();
  return <NavDropdown label={t.nav.products} links={PRODUCTS_MENU_LINKS} items={t.nav.productsMenu} />;
}

function AboutMenu() {
  const { lang: visitor, dictLang } = useT();
  const m = pickLang(factoryNav, visitor, dictLang);
  return <NavDropdown label={m.label} links={ABOUT_MENU_LINKS} items={m.items} />;
}

function useResourcesNav() {
  const tr = useTr();
  return { label: tr({ et: "Kasulikku", en: "Resources", ru: "Полезное", lv: "Noderīgi" }),
    links: ["/kasulikku", "/lahendused", "/documentation", "/sertifikaadid", "/kkk"] as const, items: [
      { label: tr({ et: "Juhendid ja artiklid", en: "Guides and articles", ru: "Руководства и статьи", lv: "Rokasgrāmatas un raksti" }), desc: "" },
      { label: tr({ et: "Lahendused", en: "Solutions", ru: "Решения", lv: "Risinājumi" }), desc: "" },
      { label: tr({ et: "Joonised ja dokumendid", en: "Drawings and documents", ru: "Чертежи и документы", lv: "Rasējumi un dokumenti" }), desc: "" },
      { label: tr({ et: "Sertifikaadid (DoP)", en: "Certificates (DoP)", ru: "Сертификаты (DoP)", lv: "Sertifikāti (DoP)" }), desc: "" },
      { label: tr({ et: "Korduma kippuvad küsimused", en: "FAQ", ru: "Частые вопросы", lv: "Biežākie jautājumi" }), desc: "" },
    ] };
}

function TrialResourcesMenu() {
  return <NavDropdown {...useResourcesNav()} />;
}

function TrialCompanyMenu() {
  const { t } = useT();
  const tr = useTr();
  return <NavDropdown label={tr({ et: "Tehasest", en: "Company", ru: "О компании", lv: "Uzņēmums" })}
    links={["/factory", "/sellers", "/uudised"]} items={[
      { label: tr({ et: "Tehas", en: "Factory", ru: "Завод", lv: "Rūpnīca" }), desc: "" },
      { label: t.nav.sellers, desc: "" },
      { label: t.nav.news, desc: "" },
    ]} />;
}

function QuoteLink() {
  const tr = useTr();
  return <Button asChild className="h-auto min-h-10 whitespace-normal rounded-sm bg-band px-4 py-2 text-center font-bold text-band-foreground hover:bg-band/90">
    <Link to="/kontakt">{tr({ et: "Küsi pakkumist", en: "Request a quote", ru: "Запросить цену", lv: "Pieprasīt cenu" })}<ArrowUpRight aria-hidden /></Link>
  </Button>;
}

function NavDropdown({ label, links, hashes, items }: { label: string; links: readonly NonNullable<LinkProps["to"]>[]; hashes?: readonly (string | undefined)[]; items: readonly { label: string; desc: string }[] }) {
  const pathname = useLocation({ select: (l) => l.pathname });
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const onSection = links.some((p, i) => !hashes?.[i] && (pathname === p || pathname.startsWith(`${p}/`)));

  return (
    <div
      ref={ref}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="true"
        className={`inline-flex items-center gap-1 whitespace-nowrap text-sm font-semibold transition-colors ${
          onSection ? "text-accent" : "text-foreground/85 hover:text-accent"
        }`}
      >
        {label}
        <span className={`text-xs transition-transform duration-150 ${open ? "rotate-180" : ""}`}>▾</span>
      </button>
      {open && (
        <div className="absolute left-1/2 top-full z-50 w-64 -translate-x-1/2 pt-2">
          <ul className="rounded-sm border-2 border-border bg-background shadow-lg">
            {items.map((item, i) => (
              <li key={item.label}>
                <Link
                  to={links[i]}
                  hash={hashes?.[i]}
                  onClick={() => setOpen(false)}
                  className="block border-b border-border px-4 py-3 last:border-b-0 hover:bg-muted"
                >
                  <span className="block text-sm font-medium leading-5">
                    {item.label}
                  </span>
                  {item.desc && <span className="mt-1 block text-xs leading-4 text-muted-foreground">{item.desc}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function HamburgerMenu() {
  const { t, dictLang: lang, lang: visitor } = useT();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const resources = useResourcesNav();

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const items = [
    { to: "/", label: t.nav.home },
    { to: "/uudised", label: t.nav.news },
    { to: "/sellers", label: t.nav.sellers },
    { to: "/resellers", label: t.nav.resellers },
    { to: "/kontakt", label: enquiryLabel(visitor) },
  ] as const;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Menu"
        aria-expanded={open}
        className="inline-flex h-9 w-9 flex-col items-center justify-center gap-[5px] rounded-sm border border-border hover:bg-muted"
      >
        <span className="block h-[2px] w-5 bg-accent" />
        <span className="block h-[2px] w-5 bg-accent" />
        <span className="block h-[2px] w-5 bg-accent" />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 max-h-[calc(100dvh-5.5rem)] w-64 overflow-y-auto rounded-sm border-2 border-border bg-background shadow-lg">
          <div className="px-4 pb-1 pt-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">
            {t.nav.products}
          </div>
          <ul className="pb-2">
            {t.nav.productsMenu.map((item, i) => (
              <li key={item.label}>
                <Link
                  to={PRODUCTS_MENU_LINKS[i]}
                  onClick={() => setOpen(false)}
                  className="block px-4 py-2 hover:bg-muted"
                >
                  <span className="block font-display text-base uppercase leading-tight">
                    {item.label}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">{item.desc}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="border-t border-border px-4 pb-1 pt-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">
            {pickLang(factoryNav, visitor, lang).label}
          </div>
          <ul className="pb-2">
            {pickLang(factoryNav, visitor, lang).items.map((item, i) => (
              <li key={item.label}>
                <Link to={ABOUT_MENU_LINKS[i]} onClick={() => setOpen(false)} className="block px-4 py-2 hover:bg-muted">
                  <span className="block font-display text-base uppercase leading-tight">{item.label}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">{item.desc}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="border-t border-border px-4 pb-1 pt-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">
            {pickLang(toolsNav, visitor, lang).label}
          </div>
          <ul className="pb-2">
            {pickLang(toolsNav, visitor, lang).items.map((item, i) => (
              <li key={item.label}>
                <Link to={TOOLS_MENU_LINKS[i]} hash={TOOLS_MENU_HASHES[i]} onClick={() => setOpen(false)} className="block px-4 py-2 hover:bg-muted">
                  <span className="block font-display text-base uppercase leading-tight">{item.label}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">{item.desc}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="border-t border-border px-4 pb-1 pt-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">{resources.label}</div>
          <ul className="pb-2">{resources.items.map((item, i) => <li key={item.label}><Link to={resources.links[i]} onClick={() => setOpen(false)} className="block px-4 py-2 text-sm font-semibold hover:bg-muted">{item.label}</Link></li>)}</ul>
          <ul className="border-t border-border py-2">
            {items.map((it) => (
              <li key={it.to}>
                <Link
                  to={it.to}
                  onClick={() => setOpen(false)}
                  className="block px-4 py-2 text-sm font-semibold text-foreground/85 hover:bg-muted hover:text-accent"
                >
                  {it.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="border-t border-border px-4 py-3">
            <LangToggle />
          </div>
        </div>
      )}
    </div>
  );
}

function Header() {
  const { t, dictLang: lang, lang: visitor } = useT();
  const tr = useTr();
  const linkCls = "whitespace-nowrap text-sm font-semibold text-foreground/85 hover:text-accent transition-colors";
  return (
    <header className="site-chrome sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="container-editorial flex min-h-[4.5rem] items-center justify-between gap-4 py-3 max-[399px]:gap-2 max-[399px]:px-3">
        <Link to="/" className="flex shrink-0 items-center gap-2.5 max-[359px]:gap-2" aria-label="Estplast">
          <img src={estplastLogo.url} alt="ESTplast" width={1032} height={361} className="h-14 w-auto max-[399px]:h-11 sm:h-[4.5rem]" />
        </Link>
        <nav className="hidden min-w-0 items-center gap-3 whitespace-nowrap text-sm xl:flex 2xl:gap-4 [&_button]:whitespace-nowrap">
          {HEADER_TRIAL_ENABLED ? <>
            <ProductsMenu />
            <Link to="/lahendused" className={linkCls}>{tr({ et: "Lahendused", en: "Solutions", ru: "Решения", lv: "Risinājumi" })}</Link>
            <ToolsMenu />
            <Link to="/resellers" className={linkCls}>{t.nav.resellers}</Link>
            <TrialResourcesMenu />
            <TrialCompanyMenu />
            <QuoteLink />
          </> : <>
          <Link to="/" className={`hidden 2xl:inline ${linkCls}`}>{t.nav.home}</Link>
          <ProductsMenu />
          <Link to="/lahendused" className={linkCls}>{tr({ et: "Lahendused", en: "Solutions", ru: "Решения", lv: "Risinājumi" })}</Link>
          <ToolsMenu />
          <TrialResourcesMenu />
          <Link to="/uudised" className={linkCls}>{t.nav.news}</Link>
          <Link to="/sellers" className={linkCls}>{t.nav.sellers}</Link>
          <Link to="/resellers" className={linkCls}>{t.nav.resellers}</Link>
          <AboutMenu />
          <Link to="/kontakt" className={linkCls}>{enquiryLabel(visitor)}</Link>
          </>}
        </nav>
        <div className="flex shrink-0 items-center gap-2 max-[399px]:gap-1 md:gap-3">
          <div className={HEADER_TRIAL_ENABLED ? "xl:hidden" : ""}><HomeLink /></div>
          {HEADER_TRIAL_ENABLED && <div className="hidden xl:block"><LangDropdown /></div>}
          <ThemeToggle />
          <div className={HEADER_TRIAL_ENABLED ? "xl:hidden" : ""}><HamburgerMenu /></div>
        </div>
      </div>
      {HEADER_TRIAL_ENABLED && <div className="border-t border-border xl:hidden"><div className="container-editorial flex items-center justify-between gap-3 py-2 max-[399px]:gap-2 max-[399px]:px-3"><div className="shrink-0 max-[399px]:[&_button]:px-1 max-[399px]:[&_div]:text-xs max-[399px]:[&_div]:tracking-normal"><LangToggle /></div><QuoteLink /></div></div>}
    </header>
  );
}

function Footer() {
  const { t, dictLang: lang, lang: visitor } = useT();
  const tr = useTr();
  // Staff pages marked "Näita jaluses" in the dashboard; loaded after the page so it never slows the first paint.
  const { data: footerPages } = useQuery({ queryKey: ["cms-footer"], queryFn: () => listFooterPages(), staleTime: 5 * 60_000 });
  return (
    <footer className="site-chrome mt-24 border-t-2 border-border bg-muted/40">
      <div className="container-editorial grid gap-8 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link to="/sellers" className="flex items-center gap-2">
            <img src="/favicon.png" alt="" width={32} height={32} className="h-8 w-8" />
            <div className="font-display text-2xl">ESTPLAST<span className="text-accent">.</span></div>
          </Link>
          <p className="mt-3 max-w-xs text-base text-muted-foreground">{t.footer.tagline}</p>
        </div>
        <div className="text-base text-muted-foreground">
          <div className="mb-2 text-xs font-bold uppercase tracking-widest text-foreground/70">Estplast Tootmine OÜ</div>
          <div>Tiigi 1, 74117 Maardu</div>
          <a href="mailto:estplast@estplast.ee" className="block hover:text-foreground">estplast@estplast.ee</a>
          <a href="tel:+3725100494" className="block hover:text-foreground">+372 510 0494</a>
          <Link to="/kontakt" className="mt-2 block font-semibold text-accent hover:underline">{enquiryLabel(visitor)} →</Link>
          <a
            href={LINKEDIN_COMPANY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 text-sm hover:text-accent"
          >
            <LinkedInIcon className="h-4 w-4 text-accent" /> LinkedIn
          </a>
        </div>
        <div className="text-base">
          <div className="mb-2 text-xs font-bold uppercase tracking-widest text-foreground/70">{t.footerDocs.title}</div>
          <ul className="space-y-1.5 text-muted-foreground">
            <li>
              <a
                href="/kasulikku/keskkonnadeklaratsioon"
                className="hover:text-foreground"
              >
                {t.footerDocs.epd}
              </a>
            </li>
            <li>
              <Link to="/documentation" className="hover:text-foreground">
                {t.footerDocs.docs}
              </Link>
            </li>
            <li>
              <Link to="/sertifikaadid" className="hover:text-foreground">
                {tr({ et: "Sertifikaadid", en: "Certificates", ru: "Сертификаты", lv: "Sertifikāti" })}
              </Link>
            </li>
            <li>
              <Link to="/kasulikku" hash="juhendmaterjalid" className="hover:text-foreground">
                {t.footerDocs.guides}
              </Link>
            </li>
            <li>
              <Link to="/privaatsuspoliitika" className="hover:text-foreground">
                {t.footerDocs.privacy}
              </Link>
            </li>
            {(footerPages ?? []).map((p) => (
              <li key={p.slug}>
                <Link to="/$slug" params={{ slug: p.slug }} className="hover:text-foreground">
                  {(visitor === "lv" && p.titles.lv) || p.titles[lang] || p.titles.et}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="text-sm text-muted-foreground md:text-right">
          <div>© {new Date().getFullYear()} Estplast. {t.footer.rights}</div>
          <Link to="/admin" className="mt-3 inline-block underline">{t.footerDocs.sales}</Link>
        </div>
      </div>
    </footer>
  );
}

function enquiryLabel(l: string) {
  return l === "lv" ? "Pieprasījums" : l === "ru" ? "Запрос" : l === "en" ? "Enquiry" : "Päring";
}

/** Latvian covers the main pages only; elsewhere LV visitors read English and are told so. */
function LvFallbackNotice() {
  const { lang } = useT();
  const { pathname } = useLocation();
  if (lang !== "lv" || isLvPath(pathname)) return null;
  return (
    <p role="note" lang="lv" className="border-b border-border bg-muted/60 px-4 py-2 text-center text-sm font-semibold">
      Šī lapa pagaidām ir pieejama angļu valodā. Jautājumi: <a className="underline" href="mailto:estplast@estplast.ee">estplast@estplast.ee</a>
    </p>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <LvFallbackNotice />
      <main className="public-content flex-1"><Wayfinding />{children}</main>
      <Footer />
    </div>
  );
}
