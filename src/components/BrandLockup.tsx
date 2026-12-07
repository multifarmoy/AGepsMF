import { useT } from "@/lib/i18n";

/**
 * Deep-green ESTPLAST lockup band: logo tile, big wordmark and the per-language
 * tagline. Placed above the page hero on the pages where the brand must be
 * unmistakable (homepage, EPS, Warmotech, Finnfoam, factory, news).
 * CVI: large green surfaces use the `band` token, which stays deep green with
 * white text in both light and dark mode.
 */
export function BrandLockup({ className = "" }: { className?: string }) {
  const { t } = useT();
  return (
    <section className={`border-b-2 border-border bg-band text-band-foreground ${className}`}>
      <div className="container-editorial flex items-center gap-3 py-2.5 md:gap-5 md:py-5">
        <img
          src="/apple-touch-icon.png"
          alt=""
          aria-hidden
          className="h-11 w-11 shrink-0 rounded-sm bg-background p-1 md:h-16 md:w-16"
        />
        <div className="min-w-0 leading-none">
          <div className="font-display text-[clamp(2rem,11vw,3.4rem)] uppercase tracking-tight md:text-5xl">
            Estplast
          </div>
          <div className="mt-1.5 text-[0.68rem] font-bold uppercase leading-snug tracking-[0.16em] opacity-90 sm:text-xs sm:tracking-[0.26em] md:mt-2">
            {t.hero.lockupTagline}
          </div>
        </div>
      </div>
    </section>
  );
}
