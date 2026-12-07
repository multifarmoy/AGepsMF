// Host wiring shared by the quick calculator and the building calculator pages: server callbacks and hand-offs.
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMemo } from "react";
import type { Calculator } from "@/calculator/calc";
import type { SubmitQuote } from "@/calculator/quote";
import type { AnalysePhoto } from "@/calculator/windows";
import type { DetailPrefill, WarmotechOpening } from "@/calculator/EnvelopeCalculator";
import { envelopeBoardsFn, envelopeLayersFn, envelopeRenovationFn } from "@/lib/envelope.functions";
import { lookupBuildings } from "@/lib/buildings.functions";
import { saveQuoteRequest } from "@/lib/quotes.functions";
import { analyseWindowPhoto } from "@/lib/window-analysis.functions";
import { HANDOVER_KEY } from "@/lib/warmotech/use-warmotech";

export function useCalculatorHost() {
  const lookup = useServerFn(lookupBuildings);
  const submit = useServerFn(saveQuoteRequest);
  const analyse = useServerFn(analyseWindowPhoto);
  const layers = useServerFn(envelopeLayersFn);
  const renovation = useServerFn(envelopeRenovationFn);
  const boards = useServerFn(envelopeBoardsFn);
  const navigate = useNavigate();
  const calculator = useMemo<Calculator>(() => ({ layers: (data) => layers({ data }), renovation: (data) => renovation({ data }), boards: (data) => boards({ data }) }), [layers, renovation, boards]);
  return {
    calculator,
    lookupBuildings: (query: string) => lookup({ data: { query } }),
    submitQuote: ((request) => submit({ data: request })) as SubmitQuote,
    analysePhoto: ((request) => analyse({ data: request })) as AnalysePhoto,
    streetViewKey: import.meta.env["VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY"] as string | undefined,
    onOpenWarmotech: (openings: WarmotechOpening[]) => {
      // The Optimator appends handed-over rows to the visitor's saved project.
      try { localStorage.setItem(HANDOVER_KEY, JSON.stringify({ rows: openings })); } catch { /* storage off: page opens empty */ }
      void navigate({ to: "/warmotech/optimaator" });
    },
    onOpenDetail: (p: DetailPrefill) => {
      void navigate({ to: "/kalkulaator/hoone", search: { wall: p.wall, material: p.material, windows: p.windows ?? undefined, target: p.target, l: p.length, w: p.width, h: p.height } });
    },
  };
}
