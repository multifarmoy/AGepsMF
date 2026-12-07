import { createContext, useContext, useEffect, type ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import { content, type Lang, type BuiltLang, type Dict } from "@/content/content";
import { contentLv } from "@/content/content.lv";
import { isSiteLang, langPath, pageLangs, splitLangPath } from "@/lib/lang-path";

export { LV_PATHS, isLvPath } from "@/lib/lv-paths";

/**
 * lang = the language in the address (/lv, /ru, /en prefix; none = Estonian), so the server HTML is already
 * in that language for search engines and AI assistants.
 * dictLang = the fully built language used for everything not yet translated: Latvian falls back to English,
 * so `Record<BuiltLang, …>` lookups keep working; Latvian-aware code reads `lang` (or uses useTr / pickLang).
 */
type Ctx = { lang: Lang; dictLang: BuiltLang; setLang: (l: Lang) => void; t: Dict };

export const builtLangs: Lang[] = ["et", "ru", "lv", "en"];

const LangContext = createContext<Ctx | null>(null);

/** Remembers the visitor's language without changing the page (used by the salesperson cards). */
export function rememberLang(l: Lang) {
  if (typeof window !== "undefined") localStorage.setItem("lang", l);
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const href = useRouterState({ select: (s) => s.location.publicHref });
  const { lang, path } = splitLangPath(href);

  // A visitor who picked a language earlier and opens a plain (Estonian) address is sent to their language once.
  useEffect(() => {
    if (lang !== "et") return;
    const saved = localStorage.getItem("lang");
    if (isSiteLang(saved) && saved !== "et" && pageLangs(path)) window.location.replace(langPath(saved, path));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setLang = (l: Lang) => {
    rememberLang(l);
    if (l !== lang && isSiteLang(l)) window.location.assign(langPath(l, path));
  };

  const dictLang: BuiltLang = lang === "lv" ? "en" : (lang as BuiltLang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <LangContext.Provider value={{ lang, dictLang, setLang, t: lang === "lv" ? contentLv : content[dictLang] }}>
      {children}
    </LangContext.Provider>
  );
}

export function useT() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useT must be used within LanguageProvider");
  return ctx;
}

/** Inline language text for page-specific strings that are not in the shared dictionary. Latvian is optional and falls back to English. */
export type Tri = { et: string; en: string; ru: string; lv?: string };
export function useTr() {
  const { lang, dictLang } = useT();
  return (s: Tri) => (lang === "lv" && s.lv) || s[dictLang];
}

/** Same fallback for any per-language object: `pickLang(obj, lang, dictLang)`. */
export function pickLang<T>(obj: Partial<Record<Lang, T>> & Record<BuiltLang, T>, lang: Lang, dictLang: BuiltLang): T {
  return (lang === "lv" && obj.lv) || obj[dictLang];
}
