import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import type { BuildingData } from "@/calculator/building";
import { polygonMetrics } from "@/calculator/geometry";
import { buildingFromEhr } from "./buildings.server";

const ADDRESS_URL = "https://inaadress.maaamet.ee/inaadress/gazetteer";
const WFS_URL = "https://gsavalik.envir.ee/geoserver/etak/ows";
const EHR_URL = "https://livekluster.ehr.ee/api/building/v2/buildingData";
const addressSchema = z.object({ addresses: z.array(z.object({ ads_oid: z.string(), pikkaadress: z.string(), liik: z.string(), tunnus: z.string().optional(), viitepunkt_x: z.string(), viitepunkt_y: z.string(), viitepunkt_b: z.string().optional(), viitepunkt_l: z.string().optional() })) });
const featureSchema = z.object({ features: z.array(z.object({ geometry: z.object({ type: z.string(), coordinates: z.unknown() }), properties: z.object({ etak_id: z.number().optional(), ads_oid: z.string().nullable().optional(), ehr_gid: z.string().nullable().optional(), korgus_m: z.number().nullable().optional() }) })) });
const ringSchema = z.array(z.array(z.number()).min(2)).min(4);

export const lookupBuildings = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ query: z.string().trim().min(3).max(160) }).parse(input))
  .handler(async ({ data }) => {
    try {
      const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
      const backendUrl = process.env['SUPABASE_URL'];
      const db = key && backendUrl ? createClient<Database>(backendUrl, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: (input, init) => { const h = new Headers(init?.headers); if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization"); h.set("apikey", key); return fetch(input, { ...init, headers: h }); } } }) : null;

      async function withInventory(b: BuildingData) {
        if (!db) return b;
        const { data: inventory, error } = await db.from("building_model_inventory").select("has_lod2,has_bim").eq("ads_oid", b.id).limit(1).maybeSingle();
        if (error) console.error("Model inventory", error.message);
        if (inventory) { b.hasLod2 = inventory.has_lod2; b.hasBim = inventory.has_bim; }
        return b;
      }

      async function fetchEhr(code: string) {
        const url = new URL(EHR_URL);
        url.searchParams.set("ehr_code", code);
        const response = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(15000) });
        if (!response.ok) throw new Error(`EHR ${response.status}`);
        return buildingFromEhr(await response.json(), url.toString(), new Date().toISOString());
      }

      if (/^\d{9}$/.test(data.query)) {
        const selected = await fetchEhr(data.query);
        if (!selected) return { buildings: [], error: "Selle EHR koodiga hoonet ei leitud." };
        return { buildings: [await withInventory(selected)] };
      }

      const addressUrl = new URL(ADDRESS_URL);
      addressUrl.searchParams.set("address", data.query);
      addressUrl.searchParams.set("results", "30");
      addressUrl.searchParams.set("features", "EHITIS");
      const ar = await fetch(addressUrl, { signal: AbortSignal.timeout(15000) });
      if (!ar.ok) { console.error("In-ADS", ar.status, await ar.text()); return { buildings: [], error: "Aadressiotsing pole hetkel saadaval." }; }
      const parsed = addressSchema.parse(await ar.json());
      const matches = parsed.addresses.filter((a) => a.liik === "E").slice(0, 8);
      const buildings = await Promise.all(matches.map(async (a): Promise<BuildingData> => {
        const b: BuildingData = { id: a.ads_oid, address: a.pikkaadress, name: null, built: null, ehrCode: a.tunnus || null, cadastralCode: null, footprintArea: null, perimeter: null, height: null, floors: null, hasLod2: null, hasBim: null, sourceUrl: addressUrl.toString(), fetchedAt: new Date().toISOString(), footprint: null };
        const x = Number(a.viitepunkt_x), y = Number(a.viitepunkt_y);
        const latitude = Number(a.viitepunkt_b), longitude = Number(a.viitepunkt_l);
        if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(latitude) && Number.isFinite(longitude) && latitude > 57 && latitude < 60 && longitude > 21 && longitude < 29) b.imagery = { maaUrl: `https://fotoladu.maaamet.ee/api.php?x=${x}&y=${y}&view4`, latitude, longitude };
        if (Number.isFinite(x) && Number.isFinite(y)) {
          const u = new URL(WFS_URL);
          const params = { service: "WFS", version: "2.0.0", request: "GetFeature", typeNames: "etak:e_401_hoone_ka", outputFormat: "application/json", srsName: "EPSG:3301", bbox: `${x - 150},${y - 150},${x + 150},${y + 150},EPSG:3301`, count: "100" };
          Object.entries(params).forEach(([k, v]) => u.searchParams.set(k, v));
          try {
            const fr = await fetch(u, { signal: AbortSignal.timeout(20000) });
            if (!fr.ok) console.error("ETAK", fr.status, await fr.text());
            else {
              const features = featureSchema.parse(await fr.json()).features;
              const f = features.find((f) => f.properties.ads_oid === a.ads_oid || (a.tunnus && f.properties.ehr_gid === a.tunnus));
              if (f) {
                const coords = f.geometry.coordinates;
                const rawRing = Array.isArray(coords) ? (f.geometry.type === "Polygon" ? coords[0] : f.geometry.type === "MultiPolygon" && Array.isArray(coords[0]) ? coords[0][0] : null) : null;
                const ring = ringSchema.safeParse(rawRing);
                if (ring.success) { const m = polygonMetrics(ring.data); b.footprint = ring.data; b.footprintArea = m.area; b.perimeter = m.perimeter; b.sourceUrl = u.toString(); }
                b.height = f.properties.korgus_m && f.properties.korgus_m > 0 ? f.properties.korgus_m : null;
                b.ehrCode = f.properties.ehr_gid || b.ehrCode;
              }
            }
          } catch (error) { console.error("Footprint lookup", error); }
        }
        return withInventory(b);
      }));

      const addressCounts = new Map<string, number>();
      for (const b of buildings) addressCounts.set(b.address, (addressCounts.get(b.address) ?? 0) + 1);
      await Promise.all(buildings.map(async (b) => {
        if (!b.ehrCode || (addressCounts.get(b.address) ?? 0) < 2) return;
        try {
          const e = await fetchEhr(b.ehrCode);
          if (!e) return;
          b.name = e.name;
          b.built = e.built;
          b.cadastralCode ??= e.cadastralCode;
          b.floors ??= e.floors;
          b.footprintArea ??= e.footprintArea;
          b.perimeter ??= e.perimeter;
          b.height ??= e.height;
          b.footprint ??= e.footprint;
        } catch (error) { console.error("EHR building details", error); }
      }));

      return { buildings, ...(!buildings.length ? { error: "Hooneid ei leitud. Täpsusta aadressi (asula, tänav, number)." } : {}) };
    } catch (error) { console.error("Building lookup", error); return { buildings: [], error: "Andmete päring ebaõnnestus. Proovi uuesti või sisesta mõõdud käsitsi." }; }
  });
