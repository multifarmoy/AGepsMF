import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Phone, Menu, X, Layers, House, Fence, PanelTop, BrickWall, FileText, Mail, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import epsImage from "@/assets/eps-panels.jpg";
import factoryAsset from "@/assets/hero-slides/factory.png.asset.json";
import { products } from "@/content/content";

const areas = [
  { id: "fassaad", name: "Fassaad", icon: BrickWall },
  { id: "katus", name: "Katus", icon: House },
  { id: "porand", name: "Põrand", icon: PanelTop },
  { id: "vundament", name: "Vundament", icon: Layers },
  { id: "karkass", name: "Karkass", icon: Fence },
] as const;

export function AnthropicDemoLayout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="anthropic-demo min-h-screen">
      <a href="#anthropic-main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-card focus:p-4">Liigu sisu juurde</a>
      <div className="border-b border-border bg-muted">
        <div className="ad-container flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
          <div className="flex items-center gap-4" aria-label="Disainivõrdlus">
            <Link to="/" className="text-muted-foreground hover:text-accent">Praegune veeb</Link>
            <Link to="/demoFable" className="text-muted-foreground hover:text-accent">Fable</Link>
          </div>
          <nav className="flex gap-4" aria-label="Kavandid">
            <Link to="/demoAnthropicSkill" activeOptions={{ exact: true }} activeProps={{ className: "font-semibold text-accent underline underline-offset-4" }}>Toode</Link>
            <Link to="/demoAnthropicSkill/tehas" activeProps={{ className: "font-semibold text-accent underline underline-offset-4" }}>Tehas</Link>
          </nav>
        </div>
      </div>
      <header className="relative z-20 border-b border-border bg-background">
        <div className="ad-container flex min-h-20 items-center justify-between gap-4">
          <Link to="/demoAnthropicSkill" className="font-display text-2xl font-bold text-accent">estplast</Link>
          <nav className="hidden items-center gap-8 lg:flex" aria-label="Põhimenüü">
            <a href="#tooted" className="hover:text-accent">Tooted</a>
            <a href="#tootmine" className="hover:text-accent">Tootmine</a>
            <a href="#dokumendid" className="hover:text-accent">Dokumendid</a>
            <a href="#kontakt" className="hover:text-accent">Kontakt</a>
          </nav>
          <div className="flex items-center gap-3">
            <a href="tel:+3725100494" className="hidden items-center gap-2 font-semibold text-accent sm:flex"><Phone size={18} />+372 510 0494</a>
            <Button variant="ghost" size="icon" className="ad-button px-3 lg:hidden" aria-label={open ? "Sulge menüü" : "Ava menüü"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</Button>
          </div>
        </div>
        {open && <nav className="ad-container flex flex-col border-t border-border py-3 lg:hidden" aria-label="Mobiilimenüü">{[["tooted", "Tooted"], ["tootmine", "Tootmine"], ["dokumendid", "Dokumendid"], ["kontakt", "Kontakt"]].map(([id, name]) => <a key={id} href={`#${id}`} onClick={() => setOpen(false)} className="py-3">{name}</a>)}<a href="tel:+3725100494" className="py-3 font-semibold text-accent">+372 510 0494</a></nav>}
      </header>
      <main id="anthropic-main">{children}</main>
      <footer className="border-t border-border">
        <div className="ad-container flex flex-wrap items-center justify-between gap-6 py-8 text-sm text-muted-foreground">
          <span>Estplast Tootmine OÜ · Tiigi 1, Maardu</span>
          <div className="flex flex-wrap gap-6"><a href="https://finnfoam.ee/" target="_blank" rel="noreferrer">Finnfoam <ArrowUpRight className="inline" size={14} /></a><a href="https://www.warmotech.com/" target="_blank" rel="noreferrer">Warmotech <ArrowUpRight className="inline" size={14} /></a><Link to="/privaatsuspoliitika">Privaatsus</Link></div>
        </div>
      </footer>
    </div>
  );
}

export function AnthropicLanding({ factory = false }: { factory?: boolean }) {
  const [area, setArea] = useState<(typeof areas)[number]["id"]>("fassaad");
  const selection = products.filter(p => p.category === area);
  return <>
    <section className={`ad-hero ${factory ? "ad-factory-hero" : "ad-product-hero"}`}>
      <img className="ad-hero-photo" src={factory ? factoryAsset.url : epsImage} alt={factory ? "EPS-plaadid tootmishallis (näidisfoto)" : "EPS-soojustusplaatide materjal ja kihid"} fetchPriority="high" />
      <div className="ad-container ad-hero-content">
        <div className="ad-hero-copy">
          <h1 className="ad-title">{factory ? "Estplast. Toodetud Maardus." : "Estplast. EPS-soojustus."}</h1>
          <p className="mt-6 max-w-md text-xl leading-relaxed">{factory ? "Oma tehas. Oma inimesed. Soojustus sinu järgmisele ehitusele." : "Fassaadist vundamendini. Leia sobiv plaat ja räägi otse tootjaga."}</p>
          <Button asChild className="ad-button mt-8"><a href="#kontakt">Küsi pakkumist</a></Button>
          <a href="tel:+3725100494" className="mt-5 flex w-fit items-center gap-2 text-base font-semibold"><Phone size={17} />+372 510 0494</a>
        </div>
      </div>
    </section>

    <section id="tooted" className="ad-section">
      <div className="ad-container">
        <div className="flex flex-wrap items-end justify-between gap-4"><h2 className="ad-heading">Mida soojustad?</h2><Link to="/demoFable/tooted" className="inline-flex items-center gap-2 text-base text-accent">Kõik tooted <ArrowUpRight size={18} /></Link></div>
        <div className="mt-8 grid grid-cols-2 gap-2 md:grid-cols-5" aria-label="Hoone osa">
          {areas.map(a => <Button key={a.id} variant={a.id === area ? "default" : "ghost"} className={`ad-area shadow-none ${a.id !== area ? "bg-muted/60" : ""}`} aria-pressed={area === a.id} onClick={() => setArea(a.id)}><a.icon size={22} />{a.name}</Button>)}
        </div>
        <div className="mt-10 grid gap-8 md:grid-cols-[1fr_1.4fr] md:gap-16">
          <img src={epsImage} alt="Valged EPS-soojustusplaadid" loading="lazy" className="ad-photo" />
          <div><p className="mb-4 text-muted-foreground" aria-live="polite">{areas.find(a => a.id === area)?.name} · {selection.length} {selection.length === 1 ? "toode" : "toodet"}</p>
            {selection.map(p => <div key={p.slug} className="ad-product-row flex items-center justify-between gap-4 border-t border-border py-5"><div><h3 className="text-xl">{p.name}</h3><p className="mt-1 text-base text-muted-foreground">{p.use}</p></div><a href={`mailto:ferenc@estplast.ee?subject=${encodeURIComponent(`Pakkumispäring: ${p.name}`)}`} aria-label={`Küsi pakkumist: ${p.name}`} title={`Küsi pakkumist: ${p.name}`} className="flex min-h-11 min-w-11 items-center justify-center text-accent"><ArrowUpRight size={24} /></a></div>)}
          </div>
        </div>
      </div>
    </section>

    <section id="tootmine" className="ad-section bg-muted/50">
      <div className="ad-container grid items-center gap-10 md:grid-cols-2 md:gap-16">
        <div><h2 className="ad-heading max-w-sm">Soojustuse taga on meie tehas.</h2><p className="mt-6 max-w-md text-lg text-muted-foreground">Estplast toodab EPS-soojustusplaate Maardus. Siit algab materjali teekond sinu ehitusplatsile.</p><p className="mt-4 max-w-md text-lg text-muted-foreground">Sobiva toote, vajaliku koguse ja tarne võimalused saad läbi rääkida otse meie müügimeeskonnaga.</p><a href="#kontakt" className="mt-6 inline-flex items-center gap-2 font-semibold text-accent">Räägi meiega <ArrowUpRight size={18} /></a></div>
        <figure><img src={factoryAsset.url} alt="EPS-plaadid tootmishallis (näidisfoto)" loading="lazy" className="ad-photo" /><figcaption className="mt-3 flex items-center gap-2 text-sm text-muted-foreground"><MapPin size={16} />Tootmine Maardus · näidisfoto</figcaption></figure>
      </div>
    </section>

    <section id="dokumendid" className="ad-section">
      <div className="ad-container grid gap-8 md:grid-cols-2 md:gap-16">
        <div><h2 className="ad-heading">Kindel valik algab andmetest.</h2><p className="mt-5 max-w-md text-lg text-muted-foreground">Tooteinfo projekteerimiseks, ehitamiseks ja materjali valimiseks.</p></div>
        <div>{[["Toimivusdeklaratsioonid", "/documentation"], ["Paigaldusjuhendid", "/kasulikku#juhendmaterjalid"], ["Keskkonnadeklaratsioon (EPD)", "/kasulikku#keskkonnadeklaratsioon"]].map(([label, url]) => <a key={label} href={url} className="flex min-h-16 items-center justify-between gap-4 border-b border-border py-4"><span className="flex items-center gap-3"><FileText size={20} className="shrink-0 text-accent" />{label}</span><ArrowUpRight size={20} className="shrink-0 text-accent" /></a>)}</div>
      </div>
    </section>

    <section id="kontakt" className="ad-section border-t border-border bg-muted/50">
      <div className="ad-container grid gap-10 md:grid-cols-2 md:gap-16"><div><h2 className="ad-heading">Räägime sinu ehitusest.</h2><p className="mt-5 max-w-md text-lg text-muted-foreground">Saada hoone osa, plaadi paksus ja vajalik kogus. Aitame leida sobiva lahenduse.</p></div><div><h3 className="text-2xl">Ferenc Traksler</h3><p className="mt-1 text-muted-foreground">Müük</p><a href="tel:+3725100494" className="mt-5 flex min-h-11 items-center gap-3 text-2xl font-semibold text-accent"><Phone size={22} />+372 510 0494</a><a href="mailto:ferenc@estplast.ee" className="mt-2 flex min-h-11 items-center gap-3 text-lg text-accent"><Mail size={20} />ferenc@estplast.ee</a><Button asChild className="ad-button mt-6"><a href="mailto:ferenc@estplast.ee?subject=Estplasti%20pakkumisp%C3%A4ring">Saada pakkumispäring</a></Button></div></div>
    </section>
  </>;
}