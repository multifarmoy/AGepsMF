import type { ReactNode } from "react";
import { Link, useLocation, useMatches, type LinkProps } from "@tanstack/react-router";
import { ArrowLeft, ChevronRight, House } from "lucide-react";
import { useTr } from "@/lib/i18n";
import { Button } from "@/components/ui/button";

function navigationPath(pathname: string) {
  return pathname.replace(/^\/(?:en|ru|lv)(?=\/|$)/, "").replace(/\/$/, "") || "/";
}

export function navigationMode(pathname: string): "none" | "brand" | "breadcrumbs" {
  const path = navigationPath(pathname);
  if (path === "/" || /^\/(?:admin|auth|api|sales|uudised-kiirpost|kert|artis|demo[^/]*|avaleht-v2|testhero|brand|brand-demo)(?:\/|$)/.test(path) || /\.(?:md|xml|txt|json|pdf)$/.test(path)) return "none";
  if (/^\/(?:warmotech|tooted\/finnfoam|tooted\/warmotech-akendele)(?:\/|$)/.test(path)) return "brand";
  return "breadcrumbs";
}

export function navigationParent(pathname: string): NonNullable<LinkProps["to"]> {
  const path = navigationPath(pathname);
  if (navigationMode(path) === "brand" || path.startsWith("/products/")) return "/products";
  if (path.startsWith("/kasulikku/")) return "/kasulikku";
  if (path.startsWith("/lahendused/")) return "/lahendused";
  if (path.startsWith("/uudised/")) return "/uudised";
  if (path.startsWith("/kalkulaator/")) return "/kalkulaator";
  if (path.startsWith("/sertifikaadid/")) return "/sertifikaadid";
  if (path.startsWith("/andmed/") || path === "/sertifikaadid") return "/documentation";
  return "/";
}

function titleFromMeta(meta: unknown): string | undefined {
  if (!Array.isArray(meta)) return undefined;
  for (const entry of meta) {
    if (entry && typeof entry === "object" && "title" in entry && typeof entry.title === "string") {
      return entry.title.replace(/\s*(?:\||—|–)\s*Estplast.*$/i, "");
    }
  }
  return undefined;
}

/** Mounted once by SiteLayout, including pages with custom headers and bottom photo sections. */
export function Wayfinding({ title }: { title?: ReactNode }) {
  const { pathname } = useLocation();
  const pageTitle = useMatches({ select: (matches) => titleFromMeta(matches.at(-1)?.meta) });
  const tr = useTr();
  const mode = navigationMode(pathname);
  if (mode === "none") return null;
  const products = tr({ et: "Tooted", en: "Products", ru: "Продукция", lv: "Produkti" });
  const useful = tr({ et: "Kasulikku", en: "Resources", ru: "Полезное", lv: "Noderīgi" });
  const home = tr({ et: "Avaleht", en: "Home", ru: "Главная", lv: "Sākums" });
  const to = navigationParent(pathname);
  const labels: Partial<Record<NonNullable<LinkProps["to"]>, string>> = {
    "/": home, "/products": products, "/kasulikku": useful,
    "/lahendused": tr({ et: "Lahendused", en: "Solutions", ru: "Решения", lv: "Risinājumi" }),
    "/uudised": tr({ et: "Uudised", en: "News", ru: "Новости", lv: "Jaunumi" }),
    "/kalkulaator": tr({ et: "Koguse kalkulaator", en: "Quantity calculator", ru: "Калькулятор количества", lv: "Daudzuma kalkulators" }),
    "/documentation": tr({ et: "Dokumendid", en: "Documents", ru: "Документы", lv: "Dokumenti" }),
    "/sertifikaadid": tr({ et: "Toimivusdeklaratsioonid", en: "Declarations of performance", ru: "Декларации характеристик", lv: "Ekspluatācijas īpašību deklarācijas" }),
  };
  const parent = { to, label: labels[to] ?? home };
  const parents = to === "/" ? [] : [parent];
  const backLink = <Button asChild variant="outline" size="sm" className="shrink-0 self-start rounded-sm font-semibold"><Link to={parent.to}><ArrowLeft aria-hidden />{parent.label}</Link></Button>;
  return <div className="guide-noprint print:hidden border-b border-border bg-background text-foreground">
    <div className="container-editorial flex min-w-0 flex-wrap items-center justify-between gap-x-6 gap-y-2 py-2">
      {mode === "brand" ? backLink : <>
      <nav aria-label={tr({ et: "Asukoht saidil", en: "Breadcrumbs", ru: "Путь по сайту", lv: "Lapas ceļš" })} className="min-w-0 text-sm">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <li><Link to="/" className="inline-flex items-center gap-1.5 hover:text-accent hover:underline"><House size={14} aria-hidden />{home}</Link></li>
          {parents.map((p) => <li key={p.to} className="inline-flex items-center gap-2"><ChevronRight size={14} className="shrink-0 text-muted-foreground" aria-hidden /><Link to={p.to} className="hover:text-accent hover:underline">{p.label}</Link></li>)}
          <li className="inline-flex min-w-0 items-start gap-2"><ChevronRight size={14} className="mt-0.5 shrink-0 text-muted-foreground" aria-hidden /><span aria-current="page" className="min-w-0 break-words font-semibold">{title ?? pageTitle ?? "Estplast"}</span></li>
        </ol>
      </nav>
      {backLink}</>}
    </div>
  </div>;
}