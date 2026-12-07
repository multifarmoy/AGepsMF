import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import type { WarmotechInput } from "./types";
import { calculateWarmotechFn } from "./warmotech.functions";

/** Runs the estimate on the server (the rules never reach the browser); re-runs shortly after the last edit. */
export function useWarmotech(input: WarmotechInput) {
  const calc = useServerFn(calculateWarmotechFn);
  const clean = { ...input, openings: input.openings.filter((o) => o.width > 0 && o.height > 0 && o.qty > 0).map(({ label, width, height, qty }) => ({ label, width, height, qty })) };
  const key = JSON.stringify(clean);
  const [debounced, setDebounced] = useState(key);
  useEffect(() => { const t = setTimeout(() => setDebounced(key), 250); return () => clearTimeout(t); }, [key]);
  const query = useQuery({
    queryKey: ["warmotech", debounced],
    queryFn: () => calc({ data: JSON.parse(debounced) }),
    enabled: clean.openings.length > 0,
    placeholderData: keepPreviousData,
    staleTime: Infinity,
    retry: 1,
  });
  /** False during the debounce too, so exports cannot mix new settings with the previous result. */
  return { ...query, isCurrent: key === debounced && !query.isFetching };
}

/** The project page keeps its project in this browser key. */
export const PROJECT_KEY = "estplast-wt-project";
/** The quick widget leaves its settings (and edited windows) here; the project page adds them once and clears it. */
export const HANDOVER_KEY = "estplast-wt-handover";
