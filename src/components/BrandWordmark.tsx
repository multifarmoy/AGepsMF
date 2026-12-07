/**
 * Large Estplast wordmark (layered-board mark + "ESTPLAST.") that fills the
 * width of its column. Shown at the top of page heroes on phones and tablets,
 * where the small header logo alone left visitors unsure whose site it is.
 * CVI: on paper it is dark with a green dot; on the green photo hero it is white.
 * `split` straddles the edge between the light top bar and the photo hero:
 * a paper strip runs behind the top half (dark letters), the bottom half sits
 * on the green (white letters). Both halves are the same artwork, clipped at 50 %.
 */
type Tone = "band" | "paper";

function Mark({ clip }: { tone: Tone; clip?: string }) {
    return (
    <div
      className={`flex items-center gap-[0.28em] leading-none ${clip ? "absolute inset-0" : ""}`}
      style={clip ? { clipPath: clip } : undefined}
      aria-hidden={clip ? true : undefined}
    >
      <img
        src="/apple-touch-icon.png"
        alt=""
        width={180}
        height={180}
        className="h-[1.05em] w-[1.05em] shrink-0 rounded-[0.12em] bg-background p-[0.06em]"
      />
      <span
        className="font-display tracking-tight text-[oklch(0.14_0_0)] [-webkit-text-stroke:1.5px_oklch(1_0_0)] [paint-order:stroke_fill] [text-shadow:0_0_6px_oklch(1_0_0/0.55),0_0_14px_oklch(1_0_0/0.3)]"
        aria-hidden
      >
        ESTPLAST<span className="text-accent">.</span>
      </span>
    </div>
  );
}

export function BrandWordmark({ tone, className = "" }: { tone: Tone | "split"; className?: string }) {
  return (
    <div className={`@container w-full ${className}`}>
      <div className="relative max-w-full" style={{ fontSize: "min(5.5rem, 11.5cqw)" }} aria-label="Estplast" role="img">
        {tone === "split" ? (
          <>
            {/* Paper strip continuing the top bar down to the wordmark's midline (the hero clips the overflow). */}
            <div className="absolute -inset-x-[100vw] -top-[100vh] bottom-1/2 bg-background" aria-hidden />
            <div className="invisible">
              <Mark tone="paper" />
            </div>
            <Mark tone="paper" clip="inset(0 0 50% 0)" />
            <Mark tone="band" clip="inset(50% 0 0 0)" />
          </>
        ) : (
          <Mark tone={tone} />
        )}
      </div>
    </div>
  );
}
