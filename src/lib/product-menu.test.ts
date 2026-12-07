import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { content } from "@/content/content";

/**
 * The "Tooted" menu must always offer exactly three lines — the three brand
 * lines (ESTplast, Finnfoam, Warmotech) — and every line has to land on a page
 * that actually exists, otherwise the sales team sends visitors to a blank screen.
 */
const LAYOUT = readFileSync(fileURLToPath(new URL("../components/SiteLayout.tsx", import.meta.url)), "utf8");
const PRODUCTS_PAGE = readFileSync(fileURLToPath(new URL("../routes/products.tsx", import.meta.url)), "utf8");

const MENU_HREFS = ["/products", "/tooted/finnfoam", "/warmotech"];

function routeFileFor(href: string) {
  // /tooted/finnfoam -> src/routes/tooted.finnfoam.tsx, /products -> src/routes/products.tsx
  return fileURLToPath(new URL(`../routes/${href.replace(/^\//, "").replace(/\//g, ".")}.tsx`, import.meta.url));
}

describe("main-menu Tooted dropdown", () => {
  it("lists exactly three lines: ESTplast, Finnfoam, Warmotech", () => {
    const menu = content.et.nav.productsMenu;
    expect(menu.map((m) => m.label)).toEqual(["ESTplast", "Finnfoam", "Warmotech"]);
  });

  it("keeps the three lines in the same order as the hrefs wired in the layout", () => {
    expect(LAYOUT).toContain(
      `const PRODUCTS_MENU_LINKS = [${MENU_HREFS.map((h) => JSON.stringify(h)).join(", ")}] as const;`,
    );
    expect(content.et.nav.productsMenu).toHaveLength(MENU_HREFS.length);
  });

  it("points every line at a real page in all three languages", () => {
    MENU_HREFS.forEach((href, i) => {
      expect(existsSync(routeFileFor(href)), `missing route file for ${href}`).toBe(true);
      for (const lang of ["et", "en", "ru"] as const) {
        const line = content[lang].nav.productsMenu[i];
        expect(line.label.trim().length, `${lang} line ${i} has no label`).toBeGreaterThan(0);
        expect(line.desc.trim().length, `${lang} line ${i} has no description`).toBeGreaterThan(0);
      }
    });
  });
});

describe("Tooted page category tiles", () => {
  it("shows both brand tiles — Finnfoam XPS and Warmotech", () => {
    for (const lang of ["et", "en", "ru"] as const) {
      const ids = content[lang].productsPage.categories.map((c) => c.id);
      expect(ids).toContain("finnfoam");
      expect(ids).toContain("warmotech");
    }
  });

  it("links the brand tiles to real pages instead of filtering the EPS grid", () => {
    expect(PRODUCTS_PAGE).toContain('finnfoam: "/tooted/finnfoam"');
    expect(PRODUCTS_PAGE).toContain('warmotech: "/warmotech"');
    expect(existsSync(routeFileFor("/tooted/finnfoam"))).toBe(true);
    expect(existsSync(routeFileFor("/warmotech"))).toBe(true);
  });

  it("gives every tile its own icon", () => {
    for (const lang of ["et", "en", "ru"] as const) {
      for (const c of content[lang].productsPage.categories) {
        expect(PRODUCTS_PAGE, `no icon for category ${c.id}`).toContain(`${c.id}:`);
      }
    }
  });
});

/**
 * 13 Nov 2026: the envelope calculator is now offered in the main-menu Tools
 * dropdown (user request). It stays out of product pages, the campaign page,
 * the sitemap and llms.txt until the team decides to promote it further.
 */
describe("main-menu Tools dropdown", () => {
  it("lists comparison, calculator and the Warmotech project optimator", () => {
    expect(LAYOUT).toContain('const TOOLS_MENU_LINKS = ["/vordlus", "/kalkulaator", "/warmotech/optimaator"] as const;');
    expect(existsSync(fileURLToPath(new URL("../routes/warmotech_.optimaator.tsx", import.meta.url)))).toBe(true);
    // the quick estimate stays on /warmotech and links to the project page
    const widget = readFileSync(fileURLToPath(new URL("../components/WarmotechOptimizer.tsx", import.meta.url)), "utf8");
    expect(widget).toContain('id="optimaator"');
    expect(widget).toContain('"/warmotech/optimaator"');
  });
});

const HIDDEN_FROM = [
  ["../routes/sooja-maja-pakett.tsx", "campaign page"],
  ["../../public/sitemap.xml", "sitemap"],
  ["../../public/llms.txt", "llms.txt"],
] as const;

describe("calculator stays hidden from clients", () => {
  it.each(HIDDEN_FROM)("keeps no link to /kalkulaator in the %s", (file, label) => {
    const text = readFileSync(fileURLToPath(new URL(file, import.meta.url)), "utf8");
    expect(text, `${label} still links to the calculator`).not.toContain("/kalkulaator");
  });
});
