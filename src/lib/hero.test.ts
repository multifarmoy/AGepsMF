import { describe, expect, it } from "vitest";
import { activeSlides, clampSeconds, playOrder } from "./hero";

describe("hero playback", () => {
  it("single mode shows only the chosen slide", () => {
    expect(playOrder({ mode: "single", singleIndex: 2 }, 5)).toEqual([2]);
  });
  it("slideshow keeps the saved order", () => {
    expect(playOrder({ mode: "slideshow", singleIndex: 0 }, 3)).toEqual([0, 1, 2]);
  });
  it("shuffle contains every slide once", () => {
    expect(playOrder({ mode: "shuffle", singleIndex: 0 }, 4, () => 0).sort()).toEqual([0, 1, 2, 3]);
  });
  it("unticked slides are left out of the public slideshow", () => {
    const slides = [{ url: "a" }, { url: "b", hidden: true }, { url: "c" }].map((s) => ({ type: "image" as const, ...s }));
    expect(activeSlides({ slides, singleIndex: 0 }).slides.map((s) => s.url)).toEqual(["a", "c"]);
  });
  it("single mode still shows the chosen slide after hidden ones are removed", () => {
    const slides = [{ url: "a", hidden: true }, { url: "b" }, { url: "c" }].map((s) => ({ type: "image" as const, ...s }));
    expect(activeSlides({ slides, singleIndex: 2 }).singleIndex).toBe(1);
    expect(activeSlides({ slides, singleIndex: 0 }).singleIndex).toBe(0);
  });
  it("seconds per slide stay between 1 and 60", () => {
    expect(clampSeconds(0)).toBe(1);
    expect(clampSeconds(120)).toBe(60);
  });
});
