import type { CSSProperties, ReactNode } from "react";
import { BrandWordmark } from "@/components/BrandWordmark";

/**
 * The one page header for every public page (CVI passport § "Page heroes").
 *
 * - `photo`: real photo at full strength; deep green fades in from the left behind
 *   the text only (same look as the share picture), white text in both modes.
 *   Product and company pages (EPS, Warmotech, Finnfoam, factory, sellers).
 * - `plain`: light paper band with the restrained diagonal hash pattern.
 *   Utility pages (contact, FAQ, guides, news, resellers, documents).
 *
 * A page carries at most one hashed band per screen; on `plain` pages the
 * header *is* that band, so the sections below stay unhashed.
 *
 * Height: phones and tablet portrait keep the full hero; on desktop (≥1100px)
 * the band, the headline and the gaps all shrink to about half, so the first
 * screen shows content instead of one large header.
 */
export type PageHeroProps = {
  variant: "photo" | "plain";
  eyebrow?: ReactNode;
  title: ReactNode;
  lede?: ReactNode;
  /** Required for `photo`. Use a real photo; it stays fully visible on the right. */
  image?: { src: string; alt: string; position?: string };
  /** `compact` for sub-pages; `dense` for catalog-style pages that prioritize content. */
  size?: "full" | "compact" | "dense";
  facts?: { k: string; v: string }[];
  /** Small element above the eyebrow (logo, back link). */
  above?: ReactNode;
  /** Buttons/links, rendered in a wrapping row. Use `heroButton()` for styling. */
  actions?: ReactNode;
  /** Longest word length when `title` is not a plain string, so it never breaks mid-word. */
  fitChars?: number;
  /** Optional additional wordmark; off by default to keep the shared header as the single brand signal. */
  wordmark?: boolean;
  /** Extra content under the actions (region chips, notes). */
  children?: ReactNode;
};

export function PageHero({ variant, eyebrow, title, lede, image, size = "full", facts, above, actions, fitChars, wordmark = false, children }: PageHeroProps) {
  const photo = variant === "photo";
  const compact = size !== "full";
  const dense = size === "dense";
  const titleSize = dense
    ? "clamp(1.75rem, 5vw, 3rem)"
    : compact ? "clamp(2rem, 7vw, 4rem)" : "clamp(2.4rem, 9vw, 6rem)";
  // Desktop: the same headline at half the size, so the whole band reads as a header.
  const titleSizeDesktop = dense
    ? "clamp(1.5rem, 2.5vw, 1.5rem)"
    : compact ? "clamp(1.6rem, 3.5vw, 2rem)" : "clamp(2rem, 4.5vw, 3rem)";
  // Shrink the headline so its longest word always fits on one line
  // (Archivo Black capitals are ~0.72em wide, 0.85 leaves margin; 56rem is the title column).
  const longest = fitChars ?? (typeof title === "string" ? Math.max(...title.split(/\s+/).map((w) => w.length)) : 0);
  const fit = (size: string) => (longest > 0 ? `min(${size}, calc(min(100vw - 3rem, 56rem) / ${(longest * 0.85).toFixed(2)}))` : size);
  const fontSize = fit(titleSize);
  const fontSizeDesktop = fit(titleSizeDesktop);

  return (
    <section
      data-hero={variant}
      className={`relative isolate overflow-hidden border-b-2 border-border ${photo ? "bg-band text-band-foreground" : "bg-muted/40"}`}
    >
      {photo && image && (
        <>
          <img
            src={image.src}
            alt={image.alt}
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover"
            style={image.position ? { objectPosition: image.position } : undefined}
          />
          {/* Phones/tablets: deep green only behind the logo and headline (top ~35 %), then fading out so the
              photo shows clearly below; desktop: green only behind the text column on the left. */}
          <div className="absolute inset-0 bg-gradient-to-b from-band/90 from-0% via-band/60 via-35% to-band/10 to-75% lg:bg-gradient-to-r lg:from-band/95 lg:from-10% lg:via-band/75 lg:via-50% lg:to-band/5 lg:to-100%" aria-hidden />
        </>
      )}
      {!photo && <div className="absolute inset-0 z-0 dashed-bg" aria-hidden />}

      <div
        className={`container-editorial relative z-10 ${
          photo
            ? dense ? "pt-4 pb-8 md:pb-10 lg:pt-10 desktop:pt-5 desktop:pb-5" : compact ? "pt-6 pb-12 md:pb-16 lg:pt-16 desktop:pt-8 desktop:pb-8" : "pt-6 pb-16 md:pb-24 lg:pt-24 desktop:pt-12 desktop:pb-12"
            : dense ? "py-6 md:py-8 desktop:py-4" : compact ? "py-12 md:py-16 desktop:py-8" : "py-16 md:py-24 desktop:py-12"
        }`}
      >
        {/* Phones/tablets: on photo heroes the wordmark straddles the light top bar and the green. */}
        {wordmark && <BrandWordmark tone={photo ? "split" : "paper"} className={`fade-up sm:hidden ${compact ? "mb-8" : "mb-10"}`} />}
        {above && <div className="fade-up mb-6 desktop:mb-3">{above}</div>}
        {eyebrow && (
          <div className={`fade-up text-sm font-bold uppercase tracking-[0.2em] ${photo ? "opacity-90" : "text-accent"}`}>
            {eyebrow}
          </div>
        )}
        <h1
          className={`hero-h1 fade-up-delay-1 ${dense ? "mt-3 desktop:mt-2" : "mt-5 desktop:mt-3"} max-w-4xl font-display uppercase leading-[0.92] [hyphens:manual] ${photo ? "[text-shadow:0_2px_12px_rgb(0_0_0/0.35)]" : ""}`}
          style={{ "--hero-fs": fontSize, "--hero-fs-desktop": fontSizeDesktop } as CSSProperties}
        >
          {title}
        </h1>
        {lede && (
          <p className={`fade-up-delay-2 ${dense ? "mt-3 text-base desktop:mt-2" : "mt-6 desktop:mt-3"} max-w-2xl leading-relaxed ${dense ? "" : compact ? "text-lg md:text-xl desktop:text-lg" : "text-xl md:text-2xl desktop:text-xl"} ${photo ? "[text-shadow:0_1px_8px_rgb(0_0_0/0.4)]" : "text-foreground/85"}`}>
            {lede}
          </p>
        )}
        {actions && <div className="fade-up-delay-2 mt-10 flex flex-wrap gap-3 desktop:mt-5">{actions}</div>}
        {children && <div className="fade-up-delay-3 mt-10 desktop:mt-5">{children}</div>}
        {facts && facts.length > 0 && (
          <dl
            className={`mt-12 grid max-w-4xl grid-cols-1 gap-px overflow-hidden rounded-sm border min-[380px]:grid-cols-2 lg:grid-cols-4 desktop:mt-6 ${
              photo ? "border-band-foreground/30 bg-band-foreground/30" : "border-border bg-border"
            }`}
          >
            {facts.map((x) => (
              <div key={x.v} className={`min-w-0 p-4 md:p-5 desktop:p-3 ${photo ? "bg-band/85 backdrop-blur-sm" : "bg-card"}`}>
                <dt className={`font-display text-lg uppercase break-words sm:text-2xl xl:text-3xl ${photo ? "" : "text-accent"}`}>{x.k}</dt>
                <dd className="mt-1 text-base opacity-90">{x.v}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}

/** Button styles that read well on each hero background. */
export function heroButton(variant: "photo" | "plain", kind: "primary" | "secondary" = "primary") {
  const base = "inline-flex min-h-14 items-center rounded-sm px-7 py-3 text-lg font-bold uppercase tracking-wide transition-opacity";
  if (variant === "photo") {
    return kind === "primary"
      ? `${base} bg-band-foreground text-band hover:opacity-90`
      : `${base} border-2 border-current bg-band/30 hover:bg-band-foreground/10`;
  }
  return kind === "primary"
    ? `${base} bg-accent text-accent-foreground hover:opacity-90`
    : `${base} border-2 border-foreground hover:bg-foreground/10`;
}

/** Section eyebrow used under the hero (factory baseline). */
export function Eyebrow({ children }: { children: ReactNode }) {
  return <div className="text-sm font-bold uppercase tracking-[0.2em] text-accent">{children}</div>;
}
