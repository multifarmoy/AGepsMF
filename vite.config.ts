// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, nitro (build-only using cloudflare as a default target),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { readFileSync } from "node:fs";
import { mcpPlugin } from "@lovable.dev/mcp-js/stacks/tanstack/vite";
import { compileGuide } from "./src/lib/guide-html";

export default defineConfig({
  vite: {
    plugins: [mcpPlugin(), {
      name: "static-guide-html",
      load(id) {
        if (!id.endsWith(".md?guide-html")) return;
        const file = id.slice(0, -"?guide-html".length);
        this.addWatchFile(file);
        return `export default ${JSON.stringify(compileGuide(readFileSync(file, "utf8")))};`;
      },
    }],
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
