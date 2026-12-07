import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

/**
 * Guard: a route file that nests other route files must render an outlet,
 * otherwise the child page silently renders the parent's content instead of
 * its own (e.g. /kasulikku/mis-on-eps showing the /kasulikku list page).
 *
 * Nesting is opted out by a trailing underscore on the parent segment
 * (`kasulikku_.$slug.tsx` is a sibling of `kasulikku.tsx`, not a child).
 */

const ROUTES_DIR = join(process.cwd(), "src", "routes");

function routeFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      out.push(...routeFiles(full));
    } else if (entry.endsWith(".tsx")) {
      out.push(full);
    }
  }
  return out;
}

function rendersOutlet(source: string): boolean {
  return /<Outlet\b/.test(source) || /component:\s*Outlet\b/.test(source);
}

describe("nested route files", () => {
  const files = routeFiles(ROUTES_DIR);
  const names = new Map<string, string>();
  for (const file of files) {
    const key = relative(ROUTES_DIR, file).replace(/\.tsx$/, "").replace(/\\/g, "/");
    names.set(key, file);
  }

  const checks: { parent: string; child: string; source: string }[] = [];
  for (const [key, file] of names) {
    const parts = key.split("/");
    const segments = parts[parts.length - 1].split(".");
    for (let i = 0; i < segments.length - 1; i++) {
      // trailing "_" on a segment means "do not nest under this name"
      if (segments[i].endsWith("_")) break;
      const parentKey = [...parts.slice(0, -1), segments.slice(0, i + 1).join(".")].join("/");
      const parentFile = names.get(parentKey);
      if (parentFile) {
        checks.push({
          parent: parentKey,
          child: key,
          source: readFileSync(parentFile, "utf8"),
        });
      }
    }
    void file;
  }

  it("finds the nested pairs to guard", () => {
    expect(checks.length).toBeGreaterThan(0);
  });

  for (const check of checks) {
    it(`${check.parent} renders an outlet so ${check.child} can show its own page`, () => {
      expect(rendersOutlet(check.source)).toBe(true);
    });
  }
});
