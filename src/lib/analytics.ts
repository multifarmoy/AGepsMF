/** Pure helpers for the privacy-first page statistics (no cookies, no IP, no user agent stored). */

export type EventKind = "view" | "download" | "outbound";
export type EventRow = { created_at: string; kind: string; path: string; target: string | null; referrer_host: string | null };

/** Paths that are never counted: staff and sign-in pages. */
export const UNTRACKED_PREFIXES = ["/admin", "/auth", "/sales", "/uudised-kiirpost", "/hinnakiri"];

export function isTrackedPath(path: string): boolean {
  return !UNTRACKED_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));
}

const DOWNLOAD_EXT = /\.(pdf|dwg|dxf|svg|md|zip|xlsx?|docx?|json)$/i;

/** Classifies a clicked link: same-site file → download, other site → outbound, else nothing. */
export function classifyLink(href: string, origin: string): { kind: EventKind; target: string } | null {
  let u: URL;
  try { u = new URL(href, origin); } catch { return null; }
  if (u.protocol !== "http:" && u.protocol !== "https:") return null;
  if (u.origin === origin) return DOWNLOAD_EXT.test(u.pathname) ? { kind: "download", target: decodeURIComponent(u.pathname).slice(0, 500) } : null;
  return { kind: "outbound", target: `${u.host}${u.pathname}`.slice(0, 500) };
}

const BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|linkedinbot|headless|lighthouse|preview/i;
export const isBot = (ua: string | null | undefined) => !ua || BOT.test(ua);

const isoDay = (d: Date) => d.toISOString().slice(0, 10);

/** Monday of the ISO week containing the date, as YYYY-MM-DD. */
export function weekStart(iso: string): string {
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  const dow = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - dow);
  return isoDay(d);
}

function top(map: Map<string, number>, n: number) {
  return [...map.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, n).map(([key, count]) => ({ key, count }));
}

export function summarize(rows: EventRow[], quoteDates: string[], now: Date, days: number, weeks = 12) {
  const daily = new Map<string, { views: number; downloads: number }>();
  for (let i = days - 1; i >= 0; i--) daily.set(isoDay(new Date(now.getTime() - i * 86400000)), { views: 0, downloads: 0 });
  const pages = new Map<string, number>(), files = new Map<string, number>(), out = new Map<string, number>(), refs = new Map<string, number>();
  const totals = { views: 0, downloads: 0, outbound: 0, quotes: 0 };
  const bump = (m: Map<string, number>, k: string) => m.set(k, (m.get(k) ?? 0) + 1);
  for (const r of rows) {
    const day = daily.get(r.created_at.slice(0, 10));
    if (r.kind === "view") { totals.views++; if (day) day.views++; bump(pages, r.path); if (r.referrer_host) bump(refs, r.referrer_host); }
    else if (r.kind === "download") { totals.downloads++; if (day) day.downloads++; if (r.target) bump(files, r.target); }
    else if (r.kind === "outbound") { totals.outbound++; if (r.target) bump(out, r.target.split("/")[0]!); }
  }
  const weekly = new Map<string, number>();
  const thisWeek = weekStart(now.toISOString());
  for (let i = weeks - 1; i >= 0; i--) weekly.set(weekStart(new Date(new Date(`${thisWeek}T00:00:00Z`).getTime() - i * 7 * 86400000).toISOString()), 0);
  const since = new Date(now.getTime() - days * 86400000).toISOString();
  for (const q of quoteDates) {
    if (q >= since) totals.quotes++;
    const w = weekStart(q);
    if (weekly.has(w)) weekly.set(w, weekly.get(w)! + 1);
  }
  return {
    totals,
    daily: [...daily.entries()].map(([day, v]) => ({ day, ...v })),
    topPages: top(pages, 15),
    topDownloads: top(files, 15),
    topOutbound: top(out, 10),
    topReferrers: top(refs, 10),
    weeklyQuotes: [...weekly.entries()].map(([week, count]) => ({ week, count })),
  };
}

export type AnalyticsSummary = ReturnType<typeof summarize>;
