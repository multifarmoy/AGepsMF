import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * The hero headline is set in Archivo Black 900, uppercase. Its longest word
 * is "SOOJUSTUSES", measured in the browser at 878px wide at a 108px font
 * size, so the word stays whole only while the font size stays at or below
 * columnWidth / 8.1257.
 *
 * The headline sits in the 7-of-12 hero column on desktop and in the full
 * content width on phones. Those columns grow with the viewport at roughly
 * 53.5% (two-column) and 86% (single-column) of the viewport width, which
 * caps the vw coefficient the clamp may use.
 *
 * The verbs under the headline ("arendame · toodame · testime") must stay on
 * ONE row, so their size is capped by the column width in container units:
 * the whole row is 2085px wide at a 108px font size in Estonian and 2778px in
 * Russian (both with the verb line's own 0.02em tracking), which caps the cqi
 * coefficient the rule may use.
 */
const WORD_WIDTH_AT_108 = 878; // "SOOJUSTUSES"
const SIZE_TO_WORD_RATIO = WORD_WIDTH_AT_108 / 108; // 8.1257
const VERB_ROW_AT_108 = 2085; // "arendame · toodame · testime"
const RU_VERB_ROW_AT_108 = 2778; // "разрабатываем · производим · тестируем"
const ROOT_PX = 16; // conservative: the site never sets a smaller root size
const SIZE_SCALE = 0.9; // the headline was trimmed to 90% of its previous size

const CSS = readFileSync(fileURLToPath(new URL("../styles.css", import.meta.url)), "utf8");

function clampAfter(index: number, label: string) {
  const match = CSS.slice(index).match(/font-size:\s*clamp\(\s*([^,]+),\s*([^,]+),\s*([^)]+)\)/);
  if (!match) throw new Error(`no clamp() font-size found for ${label}`);
  const parse = (part: string) => {
    const value = parseFloat(part);
    if (!Number.isFinite(value)) throw new Error(`unparsable clamp part: ${part}`);
    return { value, unit: part.trim().slice(String(value).length) };
  };
  return { min: parse(match[1]), vw: parse(match[2]), max: parse(match[3]) };
}

const starts = [...CSS.matchAll(/(?<!h1)\.hero-title\s*\{/g)].map((m) => m.index);
const mobile = clampAfter(starts[0], "phone rule");
const desktop = clampAfter(starts[1], "two-column rule");

function cqiCoefficient(rule: RegExp, label: string) {
  const match = CSS.match(rule);
  if (!match) throw new Error(`no min(...cqi) font-size found for ${label}`);
  return parseFloat(match[1]);
}

const verbCqi = cqiCoefficient(/\.hero-verbs\s*\{[^}]*font-size:\s*min\([^,]+,\s*([\d.]+)cqi\)/, "verb row");
const ruVerbCqi = cqiCoefficient(
  /html\[lang="ru"\] \.hero-verbs\s*\{[^}]*font-size:\s*min\([^,]+,\s*([\d.]+)cqi\)/,
  "russian verb row",
);

describe("hero headline sizing", () => {
  it("has a phone rule and a wider-screen rule", () => {
    expect(starts.length).toBe(2);
    expect(CSS.slice(0, starts[1])).toMatch(/@media \(min-width: 768px\)/);
  });

  it("short landscape screens only shrink the headline (never past the desktop cap)", () => {
    expect(CSS).toMatch(/orientation: landscape\)[^{]*\{\s*h1\.hero-title\s*\{\s*font-size:\s*max\(1\.8rem,\s*min\(6\.1vw,\s*[\d.]+vh,\s*96px\)\)/);
  });

  it("keeps the longest word whole on phones", () => {
    // single column: usable width ~0.86 * viewport -> 0.86 / 8.1257 = 10.58vw
    expect(mobile.vw.value).toBeGreaterThan(0);
    expect(mobile.vw.value).toBeLessThanOrEqual((0.86 / SIZE_TO_WORD_RATIO) * 100);
  });

  it("keeps the longest word whole in the two-column hero", () => {
    // 7-of-12 column: usable width ~0.535 * viewport -> 0.535 / 8.1257 = 6.58vw
    expect(desktop.vw.value).toBeGreaterThan(0);
    expect(desktop.vw.value).toBeLessThanOrEqual((0.535 / SIZE_TO_WORD_RATIO) * 100);
  });

  it("never grows past the size the widest hero column can hold", () => {
    // widest measured hero column is 786px -> 786 / 8.1257 = 96.7px
    expect(desktop.max.unit).toBe("px");
    expect(desktop.max.value).toBeLessThanOrEqual(96);
  });

  it("stays readable for a worker reading it at arm's length", () => {
    expect(mobile.min.unit).toBe("rem");
    expect(mobile.min.value * ROOT_PX).toBeGreaterThanOrEqual(32 * SIZE_SCALE);
  });
});

describe("hero verb row", () => {
  it("is kept on a single row", () => {
    expect(CSS).toMatch(/\.hero-verbs\s*\{[^}]*white-space:\s*nowrap/);
  });

  it("fits the whole row inside the column in estonian and english", () => {
    // 1cqi = 1% of the column, so the row fits while cqi <= 100 / (row / 108)
    expect(verbCqi).toBeGreaterThan(0);
    expect(verbCqi).toBeLessThanOrEqual(100 / (VERB_ROW_AT_108 / 108));
  });

  it("fits the whole row inside the column in russian", () => {
    expect(ruVerbCqi).toBeGreaterThan(0);
    expect(ruVerbCqi).toBeLessThanOrEqual(100 / (RU_VERB_ROW_AT_108 / 108));
    expect(ruVerbCqi).toBeLessThan(verbCqi);
  });
});
