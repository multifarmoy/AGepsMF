export type BuildingData = {
  id: string;
  address: string;
  name: string | null;
  built: number | null;
  ehrCode: string | null;
  cadastralCode: string | null;
  footprintArea: number | null;
  perimeter: number | null;
  height: number | null;
  floors: number | null;
  hasLod2: boolean | null;
  hasBim: boolean | null;
  sourceUrl: string;
  fetchedAt: string;
  footprint: number[][] | null;
  imagery?: { maaUrl: string; latitude: number; longitude: number };
};
export type BuildingLookup = (query: string) => Promise<{ buildings: BuildingData[]; error?: string }>;