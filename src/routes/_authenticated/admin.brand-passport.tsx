import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { Printer } from "lucide-react";
import stylesRaw from "@/styles.css?raw";
import { ROW_PRESET_META, ROW_PRESETS, SURFACE_CLASSES, SURFACE_STYLE_LABEL, SURFACE_STYLES } from "@/lib/page-builder";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin/brand-passport")({
  head: () => ({
    meta: [
      { title: "Brändipass — Estplast töölaud" },
      { name: "description", content: "Auto-generated Estplast Brand Passport and salesperson quick-start guide." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: BrandPassportPage,
});

/** Convert CSS oklch(L C H) into sRGB HEX + HSL so staff & designers get exact print/web values. */
function oklchToHexHsl(raw: string): { hex: string; hsl: string } | null {
  const m = /oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)/i.exec(raw);
  if (!m) return null;
  const L = Number(m[1]);
  const C = Number(m[2]);
  const H = (Number(m[3]) * Math.PI) / 180;
  const a = C * Math.cos(H);
  const b = C * Math.sin(H);

  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ * l_ * l_;
  const mm = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  const linToSrgb = (x: number) => {
    const c = Math.max(0, Math.min(1, x));
    return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
  };

  const r = linToSrgb(+4.0767416621 * l - 3.3077115913 * mm + 0.2309699292 * s);
  const g = linToSrgb(-1.2684380046 * l + 2.6097574011 * mm - 0.3413193965 * s);
  const bl = linToSrgb(-0.0041960863 * l - 0.7034186147 * mm + 1.707614701 * s);

  const hex =
    "#" +
    [r, g, bl]
      .map((v) =>
        Math.round(v * 255)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
      .toUpperCase();

  const max = Math.max(r, g, bl);
  const min = Math.min(r, g, bl);
  const d = max - min;
  const light = (max + min) / 2;
  let hue = 0;
  let sat = 0;
  if (d !== 0) {
    sat = d / (1 - Math.abs(2 * light - 1));
    if (max === r) hue = ((g - bl) / d + (g < bl ? 6 : 0)) * 60;
    else if (max === g) hue = ((bl - r) / d + 2) * 60;
    else hue = ((r - g) / d + 4) * 60;
  }
  const hsl = `hsl(${Math.round(hue)}, ${Math.round(sat * 100)}%, ${Math.round(light * 100)}%)`;
  return { hex, hsl };
}

type TokenInfo = {
  varName: string;
  label: string;
  usage: string;
  raw: string;
  hex: string;
  hsl: string;
};

function parseStylesheetTokens(css: string) {
  const rootMatch = /:root\s*\{([\s\S]*?)\}/.exec(css);
  const rootBlock = rootMatch?.[1] ?? "";
  const vars = new Map<string, string>();
  for (const m of rootBlock.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
    vars.set(m[1]!, m[2]!.trim());
  }

  const themeMatch = /@theme\s+inline\s*\{([\s\S]*?)\}/.exec(css);
  const themeBlock = themeMatch?.[1] ?? "";
  const themeVars = new Map<string, string>();
  for (const m of themeBlock.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
    themeVars.set(m[1]!, m[2]!.trim());
  }

  const paletteMeta: { varName: string; label: string; usage: string }[] = [
    { varName: "--band", label: "Metsaroheline (Band)", usage: "Suured rohelised pinnad (foto-päised, ülariba, logokaardid, tumeroheline plokk). Alati valge tekstiga nii heledas kui tumedas režiimis." },
    { varName: "--accent", label: "Brändiroheline (Accent)", usage: "Väikesed elemendid: nupud, lingid, aktiivsed vahekaardid, ikoonid ja rõhujooned. Tumedas režiimis muutub heledamaks." },
    { varName: "--paper", label: "Soe paber (Background)", usage: "Põhilehe taust heledas režiimis — soe paberitoon, mitte külm #FFFFFF." },
    { varName: "--card", label: "Valge kaart (Card)", usage: "Kõrgemad sisukaardid („Valge kaart”) 2px piirjoonega." },
    { varName: "--muted", label: "Pehme hallikasroheline (Muted)", usage: "Tabelipäised, sisestusväljade abipinnad ja sekundaarsed taustad." },
    { varName: "--border", label: "Piirjoon (Border)", usage: "2px raamid kaartidel, tabelitel ja jaotiste eraldusjoontel." },
    { varName: "--foreground", label: "Põhitekst (Foreground)", usage: "Pealkirjad ja põhitekst suure kontrastsusega." },
    { varName: "--muted-foreground", label: "Abitekst (Muted FG)", usage: "Allkirjad, kuupäevad, sildid ja sekundaarsed kirjeldused." },
    { varName: "--sky", label: "Selge taevas (Sky CTA)", usage: "Lehe lõpu üleskutse-riba (CTA) tumeda tinditeksti ja sügavsinise ülaservaga." },
    { varName: "--sky-deep", label: "Sügavsinine (Sky Deep)", usage: "Sky-riba ülaserv ja diagonaalmustri jooned." },
  ];

  const colors: TokenInfo[] = paletteMeta.map((p) => {
    const raw = vars.get(p.varName) ?? "";
    const conv = oklchToHexHsl(raw);
    return {
      ...p,
      raw,
      hex: conv?.hex ?? raw,
      hsl: conv?.hsl ?? "—",
    };
  });

  const fonts = [
    { token: "--font-display", name: "Archivo Black", stack: themeVars.get("--font-display") ?? "", role: "Suurtähtedega pealkirjad (H1–H3), nupud, numbrilised näitajad." },
    { token: "--font-sans", name: "Inter", stack: themeVars.get("--font-sans") ?? "", role: "Põhitekst, tabelid, vormid, menüüd ja tehnilised kirjeldused." },
    { token: "--font-serif", name: "Instrument Serif", stack: themeVars.get("--font-serif") ?? "", role: "Toimetuslikud rõhutused ja tsitaadid." },
  ];

  const hatches = [...css.matchAll(/@utility\s+(dashed-bg[a-z-]*)\s*\{([\s\S]*?)\}/g)].map((m) => ({
    className: m[1]!,
    rule: m[2]!.trim().replace(/\s+/g, " "),
  }));

  const radius = vars.get("--radius") ?? "0.25rem";

  return { colors, fonts, hatches, radius };
}

function BrandPassportPage() {
  const tokens = useMemo(() => parseStylesheetTokens(stylesRaw), []);

  return (
    <article className="space-y-10 pb-12 print:space-y-6 print:pb-0">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-border pb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-accent">
            Estplast Tootmine OÜ · Automaatselt genereeritud failist src/styles.css
          </p>
          <h1 className="mt-2 font-display text-4xl uppercase">Brändipass (CVI)</h1>
          <p className="mt-2 max-w-3xl text-base text-muted-foreground">
            Ühtne visuaalne juhend värvide, tüpograafia, 5 kinnitatud veerupaigutuse ja töölaua igapäevase kasutuse kohta.
            Prinditav või salvestatav PDF-ina.
          </p>
        </div>
        <Button onClick={() => window.print()} className="print:hidden">
          <Printer className="h-4 w-4" aria-hidden /> Prindi / Salvesta PDF
        </Button>
      </div>

      {/* Section 1: Color Palette */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl uppercase">1. Värvipalett ja kasutusreeglid</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {tokens.colors.map((c) => (
            <div key={c.varName} className="flex flex-col overflow-hidden rounded-sm border-2 border-border bg-card">
              <div className="h-16 w-full border-b border-border" style={{ backgroundColor: `var(${c.varName})` }} />
              <div className="flex flex-1 flex-col p-3 text-xs">
                <p className="font-bold text-foreground">{c.label}</p>
                <p className="mt-1 font-mono font-bold text-accent">{c.hex}</p>
                <p className="font-mono text-[11px] text-muted-foreground">{c.hsl}</p>
                <p className="font-mono text-[11px] text-muted-foreground">{c.varName}</p>
                <p className="mt-2 leading-snug text-muted-foreground">{c.usage}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Typography, Radii & Diagonal Hatch Patterns */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl uppercase">2. Tüpograafia, nurgad ja diagonaalmustrid</h2>
        <div className="grid gap-4 lg:grid-cols-3">
          {tokens.fonts.map((f) => (
            <div key={f.token} className="rounded-sm border-2 border-border bg-card p-4">
              <p className="font-mono text-xs text-accent">{f.token}</p>
              <p
                className="mt-2 text-2xl leading-tight"
                style={{ fontFamily: `var(${f.token})` }}
              >
                {f.name} — AaBbÕÄÖÜ 123
              </p>
              <p className="mt-2 text-sm text-muted-foreground">{f.role}</p>
              <p className="mt-2 break-all font-mono text-[11px] text-muted-foreground">{f.stack}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-sm border-2 border-border bg-card p-4">
            <h3 className="font-display text-lg uppercase">Tüpograafia skaala ja raadius</h3>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex items-baseline justify-between border-b border-border pb-1.5">
                <dt className="font-display text-2xl uppercase">H1 · Avaleht / Päis</dt>
                <dd className="font-mono text-xs text-muted-foreground">Archivo Black · 36–64px · uppercase</dd>
              </div>
              <div className="flex items-baseline justify-between border-b border-border pb-1.5">
                <dt className="font-display text-xl uppercase">H2 · Jaotis</dt>
                <dd className="font-mono text-xs text-muted-foreground">Archivo Black · 24–36px · uppercase</dd>
              </div>
              <div className="flex items-baseline justify-between border-b border-border pb-1.5">
                <dt className="text-base font-normal">Põhitekst ja tabelid</dt>
                <dd className="font-mono text-xs text-muted-foreground">Inter · 16px · line-height 1.6</dd>
              </div>
              <div className="flex items-baseline justify-between">
                <dt className="font-semibold">Nurgaraadius ja raamid</dt>
                <dd className="font-mono text-xs text-muted-foreground">
                  --radius: {tokens.radius} (rounded-sm) · border-2 (2px)
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-sm border-2 border-border bg-card p-4">
            <h3 className="font-display text-lg uppercase">Diagonaalmustrid (CVI reegel)</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Lubatud kuni <strong>1 triibuline riba ekraanivaate kohta</strong>. Mitte kunagi pika teksti, tabelite ega
              vormide taustaks.
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {tokens.hatches.map((h) => (
                <div key={h.className} className="overflow-hidden rounded-sm border border-border">
                  <div className={`h-14 w-full ${h.className}`} />
                  <p className="border-t border-border bg-background px-2 py-1 font-mono text-[11px] font-bold">
                    .{h.className}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: 5 Approved Grid Layouts & Card/Border Rules */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl uppercase">3. Viis kinnitatud veerupaigutust ja kaartide reeglid</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {ROW_PRESETS.map((preset) => {
            const meta = ROW_PRESET_META[preset];
            return (
              <div key={preset} className="rounded-sm border-2 border-border bg-card p-3">
                <div className={`grid gap-1.5 ${meta.gridClass.replace("md:", "")}`}>
                  {meta.slotClasses.map((sc, i) => (
                    <div
                      key={i}
                      className={`flex h-12 items-center justify-center rounded-sm border border-accent/40 bg-accent/15 font-mono text-[11px] font-bold text-accent ${sc.replace("md:", "")}`}
                    >
                      {i + 1}
                    </div>
                  ))}
                </div>
                <p className="mt-2 font-display text-base uppercase">{meta.label}</p>
                <p className="font-mono text-xs text-muted-foreground">{meta.ratios}</p>
              </div>
            );
          })}
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {SURFACE_STYLES.map((st) => (
            <div key={st} className={st === "default" ? "rounded-sm border-2 border-dashed border-border p-5" : SURFACE_CLASSES[st]}>
              <p className="font-mono text-xs font-bold uppercase tracking-widest opacity-80">Taustastiil</p>
              <p className="mt-1 font-display text-xl uppercase">{SURFACE_STYLE_LABEL[st]}</p>
              <p className="mt-2 text-sm opacity-90">
                {st === "default" && "Läbipaistev põhitaust — sobib jooksvale tekstile ja puhastele piltidele."}
                {st === "white" && "Valge/hele kaart 2px piirjoonega — sobib tootekaartidele, joonistele ja kokkuvõtetele."}
                {st === "dark-green" && "Sügavroheline band-pind valge tekstiga — CTA-kaartide ja oluliste esiletõstude jaoks."}
              </p>
            </div>
          ))}
        </div>

        <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          <li><strong>Mobiilivaade:</strong> kõik 5 veerupaigutust virnastuvad telefonis automaatselt ühte veergu.</li>
          <li><strong>Tehnilised tabelid:</strong> Markdowni ja tooteandmete tabelid mähitakse automaatselt keritavasse raami (<code className="font-mono">overflow-x-auto</code>).</li>
          <li><strong>CAD-sõlmjoonised:</strong> kõik Inventuurist lisatud joonised avanevad klikil/puudutusel suurendatud aknas (tap-to-zoom) koos PDF/DWG/SVG allalaadimisnuppudega.</li>
        </ul>
      </section>

      {/* Section 4: 1-Page Estonian Quick-Start Guide for Salespeople */}
      <section className="space-y-4 rounded-sm border-2 border-accent bg-card p-6 print:break-before-page">
        <div className="border-b-2 border-border pb-3">
          <p className="text-xs font-bold uppercase tracking-widest text-accent">1-leheküljeline kiirjuhend müügimeeskonnale</p>
          <h2 className="mt-1 font-display text-3xl uppercase">Kuidas luua lehti ja lisada faile</h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-3">
            <h3 className="font-display text-xl uppercase text-accent">A. PDF-i või sõlmjoonise lisamine Inventuuri</h3>
            <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed">
              <li>Ava menüüst <strong>Inventuur</strong> ja vajuta <strong>„+ Lisa”</strong>.</li>
              <li>Vali rühm (nt <em>Sõlmjoonised</em>, <em>EPS andmelehed</em> või <em>Juhendid</em>), lisa kood (nt <code className="font-mono">17</code>) ja selge pealkiri.</li>
              <li>Vali väljalt <strong>„Lae üles failid”</strong> üks või mitu faili (<strong>PDF, DWG, SVG, MD</strong>, kuni 25 MB/fail).</li>
              <li>Määra staatus (nt <em>kinnitatud</em>) ja vajuta <strong>„Salvesta”</strong>. Failid on kohe kogu müügitiimile ja lehtede redaktorile saadaval.</li>
            </ol>

            <h3 className="pt-2 font-display text-xl uppercase text-accent">B. Toote lisamine või muutmine</h3>
            <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed">
              <li>Ava <strong>Tooted</strong> → vajuta <strong>„+ Lisa toode”</strong> või olemasoleva rea juures <strong>„Muuda”</strong>.</li>
              <li>Vali sari (<em>Estplast EPS</em> või <em>Finnfoam XPS</em>), täida ainult tootja ametlikult lehelt kinnitatud näitajad (<code className="font-mono">λD</code>, <code className="font-mono">kPa</code>, paksused). Tundmatu väli jäta tühjaks!</li>
              <li>Soovi korral lae üles tootefoto ja tehniline PDF ning salvesta — muudatus uueneb avalikul saidil kohe.</li>
            </ol>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-xl uppercase text-accent">C. Uue lehe ehitamine ridade kaupa (Lehed)</h3>
            <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed">
              <li>Ava <strong>Lehed → „+ Uus leht”</strong>. Kirjuta eestikeelne pealkiri — aadress (<code className="font-mono">estplast.ee/...</code>) tekib automaatselt.</li>
              <li>Vajuta <strong>„+ Lisa rida”</strong> ja vali üks 5 paigutusest (nt <strong>2/3 + 1/3</strong> teksti ja joonise kõrvuti panekuks).</li>
              <li>Vali iga veeru jaoks ploki tüüp:
                <ul className="mt-1 list-disc pl-5 text-xs text-muted-foreground">
                  <li><strong>Tekst / Markdown</strong> — tekst, loendid ja tabelid.</li>
                  <li><strong>Pilt</strong> — foto pakitakse automaatselt ~300 KB suuruseks.</li>
                  <li><strong>Sõlmjoonis (Inventuur)</strong> — vali üles laetud CAD-joonis või PDF.</li>
                  <li><strong>Tootekaart (Tooted)</strong> — kuvab toote andmed otse kataloogist.</li>
                  <li><strong>CTA / Kontaktkaart</strong> — tumeroheline või valge üleskutse telefoniga.</li>
                </ul>
              </li>
              <li>Lisa soovi korral <strong>Klikitav link</strong> (vali olemasolev leht, toode, Inventuuri PDF või väline URL) ja kontrolli tulemust <strong>Arvuti / Tahvel / Mobiil</strong> eelvaates.</li>
              <li>Lülita sisse <strong>Avalik</strong> ja vajuta <strong>„Salvesta”</strong>. Tõlgete (EN/RU/LV) lisamiseks klõpsa vastaval keele vahekaardil.</li>
            </ol>
          </div>
        </div>
      </section>
    </article>
  );
}
