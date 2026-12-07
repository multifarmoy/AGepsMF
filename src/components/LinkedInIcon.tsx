/** Small outline LinkedIn mark in the site's green line style. */
export function LinkedInIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden className={className}>
      <rect x="2.5" y="2.5" width="19" height="19" rx="2" />
      <path d="M7.5 10v6.5M7.5 7.3v.2M11 16.5V10m0 3c0-1.8 1.2-3 2.7-3s2.8 1 2.8 3v3.5" strokeLinecap="round" />
    </svg>
  );
}
