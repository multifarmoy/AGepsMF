/** `hidden: true` keeps the slide saved in the list but leaves it out of the public slideshow. */
export type HeroSlide = { type: "image" | "video"; url: string; eyebrow?: string; headline?: string; title?: string; hidden?: boolean };
export type HeroMode = "slideshow" | "shuffle" | "single";
export type HeroConfig = { mode: HeroMode; seconds: number; singleIndex: number; slides: HeroSlide[] };

export const HERO_MIN_SECONDS = 1;
export const HERO_MAX_SECONDS = 60;

export function clampSeconds(s: number) {
  if (!Number.isFinite(s)) return 3.5;
  return Math.min(HERO_MAX_SECONDS, Math.max(HERO_MIN_SECONDS, s));
}

/**
 * Slides the public slideshow plays: only ticked (not hidden) ones.
 * `singleIndex` points into the full saved list; it is remapped to the visible list,
 * falling back to the first visible slide when the chosen one is hidden.
 */
export function activeSlides(cfg: Pick<HeroConfig, "slides" | "singleIndex">): { slides: HeroSlide[]; singleIndex: number } {
  const slides: HeroSlide[] = [];
  let singleIndex = 0;
  cfg.slides.forEach((s, i) => {
    if (s.hidden) return;
    if (i === cfg.singleIndex) singleIndex = slides.length;
    slides.push(s);
  });
  return { slides, singleIndex };
}

/** Play order of slide indexes for a mode. `rand` is injectable for tests. */
export function playOrder(cfg: Pick<HeroConfig, "mode" | "singleIndex">, count: number, rand: () => number = Math.random): number[] {
  if (count <= 0) return [];
  if (cfg.mode === "single") return [Math.min(Math.max(0, cfg.singleIndex), count - 1)];
  const order = Array.from({ length: count }, (_, i) => i);
  if (cfg.mode === "shuffle") {
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
  }
  return order;
}
