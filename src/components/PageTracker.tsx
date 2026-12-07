import { useEffect, useRef } from "react";
import { useLocation } from "@tanstack/react-router";
import { trackEvent } from "@/lib/analytics.functions";
import { classifyLink, isTrackedPath } from "@/lib/analytics";

type Lang = "et" | "en" | "ru" | "fi" | "lv";
const lang = (): Lang | undefined => {
  const l = (typeof localStorage !== "undefined" && localStorage.getItem("lang")) || "et";
  return (["et", "en", "ru", "fi", "lv"] as const).find((x) => x === l);
};
const optedOut = () => typeof navigator !== "undefined" && (navigator.doNotTrack === "1" || (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl === true);

/** Anonymous page-view and download counter: no cookies, no IDs; honours Do Not Track. */
export function PageTracker() {
  const pathname = useLocation({ select: (l) => l.pathname });
  const first = useRef(true);

  useEffect(() => {
    if (optedOut() || !isTrackedPath(pathname)) return;
    const referrer = first.current ? document.referrer || undefined : undefined;
    first.current = false;
    void trackEvent({ data: { kind: "view", path: pathname, referrer, lang: lang() } }).catch(() => {});
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (optedOut()) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const hit = classifyLink(a.getAttribute("href")!, window.location.origin);
      const path = window.location.pathname;
      if (!hit || !isTrackedPath(path)) return;
      void trackEvent({ data: { kind: hit.kind, path, target: hit.target, lang: lang() } }).catch(() => {});
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
