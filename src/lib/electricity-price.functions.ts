import { createServerFn } from "@tanstack/react-start";
import { averageEurPerKWh } from "@/lib/thermal/physics.server";

export type SpotPrice = { avgEurKWh: number; from: string; to: string; points: number; source: string };
const DAYS = 30;
const TTL_MS = 6 * 3600_000;
let cache: { at: number; value: SpotPrice } | null = null;

/** 30-day average Estonian day-ahead price (Nord Pool data published by Elering). Errors return null so pages still render. */
export const getSpotPrice = createServerFn({ method: "GET" }).handler(async (): Promise<SpotPrice | null> => {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.value;
  const end = new Date();
  const start = new Date(end.getTime() - DAYS * 86400_000);
  const url = `https://dashboard.elering.ee/api/nps/price?start=${start.toISOString()}&end=${end.toISOString()}`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return cache?.value ?? null;
    const body = (await res.json()) as { success?: boolean; data?: { ee?: { timestamp: number; price: number }[] } };
    const ee = (body.data?.ee ?? []).filter((p) => Number.isFinite(p.price));
    const avg = averageEurPerKWh(ee.map((p) => p.price));
    if (avg === null) return cache?.value ?? null;
    const value: SpotPrice = { avgEurKWh: avg, from: start.toISOString(), to: end.toISOString(), points: ee.length, source: "https://dashboard.elering.ee" };
    cache = { at: Date.now(), value };
    return value;
  } catch {
    return cache?.value ?? null;
  }
});
