import type { ButtonHTMLAttributes } from "react";

// Local design-system control: standalone builds have no host-app dependencies.
export function Button({ className = "", type = "button", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-sm border-2 border-border px-3 py-2 font-bold transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-wait disabled:opacity-60 ${className}`} {...props} />;
}

export function NumberField({ label, value, onChange, step = 1, min = 0, unit, hideLabel = false }: { label: string; value: number; onChange: (value: number) => void; step?: number; min?: number; unit?: string; hideLabel?: boolean }) {
  return <label className="flex min-w-0 flex-col gap-1 text-sm font-semibold"><span className={hideLabel ? "sr-only" : ""}>{label}</span><span className="flex items-center gap-2"><input type="number" inputMode="decimal" min={min} step={step} value={value} onChange={(e) => { const n = Number(e.target.value); if (Number.isFinite(n)) onChange(Math.max(min, n)); }} className="h-12 w-full min-w-0 rounded-sm border-2 border-border bg-background px-3 text-lg font-bold text-foreground" />{unit && <span className="shrink-0 text-xs text-muted-foreground">{unit}</span>}</span></label>;
}