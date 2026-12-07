import { z } from "zod";
import type { BuildingData } from "@/calculator/building";
import { polygonMetrics } from "@/calculator/geometry";

const optionalScalar = z.union([z.string(), z.number()]).nullish();
const ringSchema = z.array(z.array(z.number()).min(2)).min(4);
const ehrSchema = z.object({
  ehitis: z.object({
    ehitiseAndmed: z.object({
      adsOid: z.string().nullish(),
      ehrKood: z.union([z.string(), z.number()]),
      nimetus: z.string().nullish(),
      taisaadress: z.string().nullish(),
      esmaneKasutus: optionalScalar,
    }),
    ehitisePohiandmed: z.object({
      ehitisalunePind: optionalScalar,
      korgus: optionalScalar,
      maxKorrusteArv: optionalScalar,
    }).nullish(),
    ehitiseKujud: z.object({
      ruumikuju: z.array(z.object({
        lahiaadress: z.string().nullish(),
        geometry: z.object({ type: z.string(), coordinates: z.unknown() }).nullish(),
      })),
    }).nullish(),
    ehitiseKatastriyksused: z.object({
      ehitiseKatastriyksus: z.array(z.object({ katastritunnus: z.string().nullish() })),
    }).nullish(),
  }).nullish(),
});

function positiveNumber(value: unknown) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** Map one explicitly selected EHR record without borrowing another building's geometry. */
export function buildingFromEhr(input: unknown, sourceUrl: string, fetchedAt: string): BuildingData | null {
  const parsed = ehrSchema.safeParse(input);
  if (!parsed.success || !parsed.data.ehitis) return null;
  const e = parsed.data.ehitis;
  const a = e.ehitiseAndmed;
  const p = e.ehitisePohiandmed;
  const shape = e.ehitiseKujud?.ruumikuju?.[0];
  const geometry = shape?.geometry;
  const coords = geometry?.coordinates;
  const rawRing = Array.isArray(coords)
    ? geometry?.type === "Polygon"
      ? coords[0]
      : geometry?.type === "MultiPolygon" && Array.isArray(coords[0])
        ? coords[0][0]
        : null
    : null;
  const ring = ringSchema.safeParse(rawRing);
  const metrics = ring.success ? polygonMetrics(ring.data) : null;
  const ehrCode = String(a.ehrKood);
  const cadastralCode = e.ehitiseKatastriyksused?.ehitiseKatastriyksus?.find((item) => item.katastritunnus)?.katastritunnus ?? null;

  return {
    id: a.adsOid || ehrCode,
    address: a.taisaadress || shape?.lahiaadress || `EHR ${ehrCode}`,
    name: a.nimetus || null,
    built: positiveNumber(a.esmaneKasutus),
    ehrCode,
    cadastralCode,
    footprintArea: metrics && metrics.area > 0 ? metrics.area : positiveNumber(p?.ehitisalunePind),
    perimeter: metrics && metrics.perimeter > 0 ? metrics.perimeter : null,
    height: positiveNumber(p?.korgus),
    floors: positiveNumber(p?.maxKorrusteArv),
    hasLod2: null,
    hasBim: null,
    sourceUrl,
    fetchedAt,
    footprint: ring.success ? ring.data : null,
  };
}
