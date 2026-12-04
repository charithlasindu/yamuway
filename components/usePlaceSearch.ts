import { useCallback, useEffect, useRef, useState } from "react";
import { PLACE_SEARCH } from "@/lib/config";
import { searchPlaces } from "@/lib/placesClient";
import type { PlaceSuggestion } from "@/lib/types";

type SearchState =
  | { status: "idle" | "loading" | "error" }
  | { status: "done"; suggestions: PlaceSuggestion[] };

/** Debounced place search. A new search or `reset` cancels the previous one. */
export function usePlaceSearch() {
  const [state, setState] = useState<SearchState>({ status: "idle" });
  const timer = useRef<number>(undefined);
  const request = useRef<AbortController>(null);

  const cancel = useCallback(() => {
    window.clearTimeout(timer.current);
    request.current?.abort();
  }, []);

  useEffect(() => cancel, [cancel]);

  function reset() {
    cancel();
    setState({ status: "idle" });
  }

  function search(text: string) {
    const query = text.trim();
    if (query.length < PLACE_SEARCH.minChars) {
      reset();
      return;
    }
    cancel();
    setState({ status: "loading" });
    timer.current = window.setTimeout(async () => {
      const controller = new AbortController();
      request.current = controller;
      try {
        const suggestions = await searchPlaces(query, controller.signal);
        if (!controller.signal.aborted) {
          setState({ status: "done", suggestions });
        }
      } catch {
        if (!controller.signal.aborted) setState({ status: "error" });
      }
    }, PLACE_SEARCH.debounceMs);
  }

  return { state, search, reset };
}
