import { defineConfig, type Plugin } from "vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { compileGuide } from "./src/lib/guide-html";
import { faqMarkdown, localizedFaq } from "./src/content/faq";
import { certificatesMarkdown, declarationMarkdown, DECLARATIONS } from "./src/content/certificates";
import { languageSitemap, SITE } from "./src/lib/lang-path";

function staticGuideHtmlPlugin(): Plugin {
  return {
    name: "static-guide-html",
    load(id) {
      if (!id.endsWith(".md?guide-html")) return;
      const file = id.slice(0, -"?guide-html".length);
      this.addWatchFile(file);
      return `export default ${JSON.stringify(compileGuide(readFileSync(file, "utf8")))};`;
    },
  };
}

/**
 * Emits static Markdown and XML machine files directly into dist/ at build time
 * so Caddy serves them with zero Node.js runtime in production.
 */
function staticMachineFilesPlugin(): Plugin {
  return {
    name: "static-machine-files",
    generateBundle() {
      const emit = (fileName: string, source: string) =>
        this.emitFile({ type: "asset", fileName, source });

      emit("kkk.md", faqMarkdown(localizedFaq("et"), "et"));
      emit("kkk.en.md", faqMarkdown(localizedFaq("en"), "en"));
      emit("kkk.ru.md", faqMarkdown(localizedFaq("ru"), "ru"));

      emit("sertifikaadid.md", certificatesMarkdown(SITE, "et"));
      for (const dop of DECLARATIONS) {
        emit(`sertifikaadid/md/${dop.slug}`, declarationMarkdown(dop, SITE, "et"));
      }

      const sitemapPath = resolve(process.cwd(), "public/sitemap.xml");
      const etSitemap = readFileSync(sitemapPath, "utf8");
      emit("sitemap.languages.xml", languageSitemap(etSitemap));
    },
  };
}

export default defineConfig({
  plugins: [
    tanstackRouter({
      target: "react",
      autoCodeSplitting: true,
    }),
    react(),
    tailwindcss(),
    tsconfigPaths(),
    staticGuideHtmlPlugin(),
    staticMachineFilesPlugin(),
  ],
  resolve: {
    alias: {
      "@": resolve(process.cwd(), "src"),
    },
  },
  server: {
    proxy: {
      "/api": {
        target: process.env.VITE_PB_PROXY_TARGET || "http://127.0.0.1:8090",
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: "dist",
    sourcemap: false,
  },
});
