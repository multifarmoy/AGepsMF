import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { compareBoardsFn, wallSectionFn } from "./thermal.functions";
import type { CompareInput, CompareResult, WallInput, WallResult } from "./types";

function useDebouncedKey(value: unknown, ms = 200) {
  const key = JSON.stringify(value);
  const [debounced, setDebounced] = useState(key);
  useEffect(() => { const t = setTimeout(() => setDebounced(key), ms); return () => clearTimeout(t); }, [key, ms]);
  return { key, debounced };
}

/** Figures come from the server; `initial` (from the route loader) fills the first paint when inputs match. */
export function useCompare(input: CompareInput, initial?: { input: CompareInput; result: CompareResult } | null) {
  const calc = useServerFn(compareBoardsFn);
  const { debounced } = useDebouncedKey(input);
  const seed = initial && JSON.stringify(initial.input) === debounced ? initial.result : undefined;
  return useQuery({ queryKey: ["eps-compare", debounced], queryFn: () => calc({ data: JSON.parse(debounced) }), initialData: seed, placeholderData: keepPreviousData, staleTime: Infinity, retry: 1 });
}

export function useWallSection(input: WallInput, initial?: { input: WallInput; result: WallResult[] } | null) {
  const calc = useServerFn(wallSectionFn);
  const { debounced } = useDebouncedKey(input);
  const seed = initial && JSON.stringify(initial.input) === debounced ? initial.result : undefined;
  return useQuery({ queryKey: ["wall-section", debounced], queryFn: () => calc({ data: JSON.parse(debounced) }), initialData: seed, placeholderData: keepPreviousData, staleTime: Infinity, retry: 1 });
}
