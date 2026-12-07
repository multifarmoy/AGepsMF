import type { ReactNode } from "react";

/**
 * Calculator pages: no right-click menu, text selection or dragging outside form fields.
 * Stops casual copying; the real protection is that the rules run on the server.
 */
export function NoCopy({ children, className = "" }: { children: ReactNode; className?: string }) {
  const field = (t: EventTarget | null) => t instanceof Element && Boolean(t.closest("input, textarea, select, [contenteditable=true]"));
  return (
    <div
      className={`no-copy ${className}`}
      onContextMenu={(e) => { if (!field(e.target)) e.preventDefault(); }}
      onDragStart={(e) => { if (!field(e.target)) e.preventDefault(); }}
      onCopy={(e) => { if (!field(e.target)) e.preventDefault(); }}
    >
      {children}
    </div>
  );
}
