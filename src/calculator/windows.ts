export type ScanBox = { x: number; y: number; w: number; h: number };
export type WindowEstimate = { id: string; kind: string; width: number; height: number; included: boolean; confidence: string; needsCheck?: boolean; checkReason?: string; page?: number; box?: ScanBox; preview?: string };
export type AnalysePhoto = (input: { image: string; fileName: string; note: string }) => Promise<{ windows: WindowEstimate[]; warnings: string[]; error?: string }>;
export type BuildingImagery = { maaUrl: string; latitude: number; longitude: number };
export type LocateImagery = (query: string) => Promise<BuildingImagery>;

export function windowTotals(windows: WindowEstimate[]) {
  const selected = windows.filter((w) => w.included && Number.isFinite(w.width) && Number.isFinite(w.height) && w.width > 0 && w.height > 0);
  return { count: selected.length, area: selected.reduce((sum, w) => sum + w.width * w.height, 0), perimeter: selected.reduce((sum, w) => sum + 2 * (w.width + w.height), 0) };
}

/** Counts are planning guidance, not a guarantee of camera visibility. */
export function facadePhotoCount(length: number, narrowStreet = false) {
  return Math.max(1, Math.ceil(length / (narrowStreet ? 10 : 20)));
}