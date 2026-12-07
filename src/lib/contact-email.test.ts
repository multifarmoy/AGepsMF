import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * Estplast's general inbox is estplast@estplast.ee. The old marketing@ address
 * is retired, so no page may print it: a visitor who writes there reaches
 * nobody, and the privacy policy is the one page people read when they want to
 * reach a real person about their data.
 */
const read = (rel: string) =>
  readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");

const LAYOUT = read("../components/SiteLayout.tsx");
const PRIVACY = read("../routes/privaatsuspoliitika.tsx");
const CONTENT = read("../content/content.ts");

const RETIRED = "marketing@estplast.ee";
const CURRENT = "estplast@estplast.ee";

describe("general contact email", () => {
  it("is never the retired marketing inbox", () => {
    for (const [name, source] of [
      ["SiteLayout", LAYOUT],
      ["privaatsuspoliitika", PRIVACY],
      ["content", CONTENT],
    ]) {
      expect(source, `${name} still shows the retired address`).not.toContain(RETIRED);
    }
  });

  it("is printed in the footer as a working mail link", () => {
    expect(LAYOUT).toContain(`href="mailto:${CURRENT}"`);
    expect(LAYOUT).toContain(`>${CURRENT}<`);
  });

  it("is printed in the privacy policy in every language", () => {
    // et / en / ru each carry a controller clause and a rights clause
    expect(PRIVACY.split(CURRENT).length - 1).toBeGreaterThanOrEqual(6);
  });

  it("is the general address in the contact content for every built language", () => {
    expect(CONTENT.split(`general: "${CURRENT}"`).length - 1).toBeGreaterThanOrEqual(3);
  });
});
