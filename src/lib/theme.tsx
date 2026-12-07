import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Theme = "light" | "dark" | "carbon";
type Ctx = { theme: Theme; toggle: () => void };
const ThemeCtx = createContext<Ctx | null>(null);

export const nextTheme = (theme: Theme): Theme => theme === "light" ? "dark" : theme === "dark" ? "carbon" : "light";
export const isTheme = (value: unknown): value is Theme => value === "light" || value === "dark" || value === "carbon";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const saved: unknown = localStorage.getItem("theme");
      if (isTheme(saved)) setTheme(saved);
    } catch { /* storage off: the switch still works for this visit */ }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready || typeof document === "undefined") return;
    const root = document.documentElement;
    root.classList.toggle("dark", theme !== "light");
    root.classList.toggle("carbon", theme === "carbon");
    root.dataset.theme = theme;
    try { localStorage.setItem("theme", theme); } catch { /* storage off */ }
  }, [theme, ready]);
  return (
    <ThemeCtx.Provider value={{ theme, toggle: () => setTheme(nextTheme) }}>
      {children}
    </ThemeCtx.Provider>
  );
}

export function useTheme() {
  const c = useContext(ThemeCtx);
  if (!c) throw new Error("useTheme must be inside ThemeProvider");
  return c;
}
