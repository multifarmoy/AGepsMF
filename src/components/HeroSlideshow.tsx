import { useEffect, useMemo, useState } from "react";
import { useQuery, type QueryClient } from "@tanstack/react-query";
const s0 = { url: "/assets/hero-slides/building.png" } as const;
const s1 = { url: "/assets/hero-slides/wt1_kood_made_work.jpg" } as const;
const s2 = { url: "/assets/hero-slides/wt2_kood_made_work.jpg" } as const;
const s3 = { url: "/assets/hero-slides/wt3_kood_made_work.jpg" } as const;
const s4 = { url: "/assets/hero-slides/FF1_kood_made_work.jpg" } as const;
const s5 = { url: "/assets/hero-slides/ffUUSxPS_kood_made_work.jpg" } as const;
const s6 = { url: "/assets/hero-slides/MFRAME_PROFILIAI_2160x800_kood_made_work.jpg" } as const;
const s7 = { url: "/assets/hero-slides/Multilayernaujas_5_kood_made_work.jpg" } as const;
const s8 = { url: "/assets/hero-slides/ProSYSTEM_PROFILIS_GELT_kood_made_work.jpg" } as const;
const s9 = { url: "/assets/hero-slides/factory.png" } as const;
import { getHeroConfig } from "@/lib/hero.functions";
import { activeSlides, clampSeconds, playOrder, type HeroConfig, type HeroSlide } from "@/lib/hero";

export const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  ...[s0, s1, s2, s3, s4, s5, s6, s7, s8, s9].map((a) => a.url),
  "/images/hero/screenshot-13.jpg",
].map((url) => ({ type: "image" as const, url }));

export const DEFAULT_HERO: HeroConfig = { mode: "slideshow", seconds: 3.5, singleIndex: 0, slides: DEFAULT_HERO_SLIDES };

export const heroQuery = { queryKey: ["hero-config"], queryFn: () => getHeroConfig(), staleTime: 60_000 };

/**
 * Route loader helper: fetches the saved slides before the page renders, so SSR and the
 * first client paint already show them (no flash of the built-in slides). Never throws.
 */
export function loadHero(queryClient: QueryClient): Promise<HeroConfig | null> {
  return queryClient.ensureQueryData(heroQuery).catch(() => null);
}

/** `initial` = loader result (null means "no saved setup, use built-in slides"). */
type Props = { className?: string; aspect?: string; alt?: string; interval?: number; config?: HeroConfig; initial?: HeroConfig | null };

export function HeroSlideshow({ className = "", aspect = "aspect-[4/5]", alt = "Estplast tooted", interval, config, initial }: Props) {
  const { data } = useQuery({ ...heroQuery, enabled: !config, ...(initial !== undefined ? { initialData: initial } : {}) });
  const saved = config ?? data ?? DEFAULT_HERO;
  const active = useMemo(() => activeSlides(saved), [saved]);
  const cfg = useMemo(() => ({ ...saved, ...active }), [saved, active]);
  const slides = cfg.slides;
  const [seed, setSeed] = useState(0);
  // Shuffle only after hydration so server and client render the same first slide.
  useEffect(() => setSeed(1), []);
  const order = useMemo(() => (seed ? playOrder(cfg, slides.length) : playOrder({ ...cfg, mode: cfg.mode === "shuffle" ? "slideshow" : cfg.mode }, slides.length)), [cfg, slides.length, seed]);
  const ms = (interval ?? clampSeconds(cfg.seconds) * 1000);
  const [pos, setPos] = useState(0);
  useEffect(() => { setPos(0); }, [order]);
  useEffect(() => {
    if (order.length < 2) return;
    const id = setInterval(() => setPos((p) => (p + 1) % order.length), ms);
    return () => clearInterval(id);
  }, [ms, order]);
  const current = order[pos] ?? 0;
  const s = slides[current];

  return (
    <div className={`relative ${aspect} w-full overflow-hidden rounded-sm bg-muted ring-1 ring-border ${className}`}>
      {slides.map((sl, idx) => {
        const vis = idx === current ? "opacity-100" : "opacity-0";
        const cls = `absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${vis}`;
        return sl.type === "video" ? (
          <video key={idx + sl.url.slice(0, 60)} src={sl.url} className={cls} muted loop autoPlay playsInline aria-label={sl.title || alt} />
        ) : (
          <img key={idx + sl.url.slice(0, 60)} src={sl.url} alt={sl.title || alt} loading={idx === 0 ? "eager" : "lazy"} className={cls} />
        );
      })}
      {s && (s.eyebrow || s.headline || s.title) && (
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-foreground/80 to-transparent p-4 pb-8 text-background">
          {s.eyebrow && <div className="text-xs font-bold uppercase tracking-[0.2em]">{s.eyebrow}</div>}
          {s.headline && <div className="mt-1 font-display text-2xl uppercase leading-tight">{s.headline}</div>}
          {s.title && <div className="mt-1 text-base">{s.title}</div>}
        </div>
      )}
      {order.length > 1 && (
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
          {order.map((idx, p) => (
            <button key={p} aria-label={`Slide ${p + 1}`} onClick={() => setPos(p)}
              className={`h-1.5 rounded-full transition-all ${p === pos ? "w-6 bg-accent" : "w-1.5 bg-background/60"}`} />
          ))}
        </div>
      )}
    </div>
  );
}
