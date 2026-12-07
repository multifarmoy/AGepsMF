import { useState } from "react";
import { Check, Share2 } from "lucide-react";

/**
 * Small icon button that hands a contact-card link to the phone's share sheet,
 * or copies it when the browser has no share sheet (most desktops).
 */
export function ShareCardButton({ url, title, label, copied, className = "" }: {
  url: string;
  title: string;
  label: string;
  copied: string;
  className?: string;
}) {
  const [done, setDone] = useState(false);
  const onClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (typeof navigator !== "undefined" && "share" in navigator) {
      try { await navigator.share({ title, url }); return; } catch (err) {
        if ((err as DOMException)?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setDone(true);
      setTimeout(() => setDone(false), 2000);
    } catch { window.prompt(label, url); }
  };
  return (
    <button type="button" onClick={onClick} aria-label={done ? copied : label} title={done ? copied : label}
      className={`inline-flex items-center justify-center rounded-sm transition ${className}`}>
      {done ? <Check className="h-4 w-4" aria-hidden /> : <Share2 className="h-4 w-4" aria-hidden />}
      <span role="status" className="sr-only">{done ? copied : ""}</span>
    </button>
  );
}
