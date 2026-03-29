import { ref, onUnmounted, type Ref } from "vue";
import { searchCities } from "@/services/openweather";
import { isApiError } from "@/services/openweather/types";
import type { GeoCity, ApiError } from "@/services/openweather/types";

const DEBOUNCE_MS = 300;
const MIN_QUERY_LEN = 2;
const TIMEOUT_MS = 10_000;

interface UseCitySearchOptions {
  locale: Ref<string>;
  activeCities: Ref<GeoCity[]>;
}

export type SearchStatus = "idle" | "loading" | "error" | "no-results";

export interface UseCitySearchReturn {
  query: Ref<string>;
  suggestions: Ref<GeoCity[]>;
  status: Ref<SearchStatus>;
  apiError: Ref<ApiError | null>;
  lastQuery: Ref<string>;
  search: (rawQuery: string) => void;
  selectCity: (city: GeoCity) => boolean;
  clear: () => void;
  retry: () => void;
}

export function useCitySearch({
  activeCities,
}: UseCitySearchOptions): UseCitySearchReturn {
  const query = ref("");
  const suggestions = ref<GeoCity[]>([]);
  const status = ref<SearchStatus>("idle");
  const apiError = ref<ApiError | null>(null);
  const lastQuery = ref("");

  let debounceTimer: ReturnType<typeof setTimeout> | null = null;
  let currentController: AbortController | null = null;

  function isDuplicate(city: GeoCity): boolean {
    const round = (n: number) => Math.round(n * 10000) / 10000;
    return activeCities.value.some(
      (c) =>
        round(c.lat) === round(city.lat) && round(c.lon) === round(city.lon),
    );
  }

  async function doSearch(q: string): Promise<void> {
    if (currentController) currentController.abort();
    currentController = new AbortController();
    const controller = currentController;

    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

    status.value = "loading";
    apiError.value = null;
    suggestions.value = [];
    lastQuery.value = q.toLowerCase();

    try {
      const results = await searchCities(q, controller.signal);
      clearTimeout(timeoutId);

      if (controller.signal.aborted) return;

      suggestions.value = results;
      status.value = results.length === 0 ? "no-results" : "idle";
    } catch (err: unknown) {
      clearTimeout(timeoutId);
      if (controller.signal.aborted) {
        if (controller === currentController) {
          apiError.value = {
            code: "API_ERROR",
            kind: "network",
            message: "Request timed out",
            status: 0,
            source: "openweather",
          };
          status.value = "error";
        }
        return;
      }
      if (isApiError(err)) {
        apiError.value = err;
      } else {
        apiError.value = {
          code: "API_ERROR",
          kind: "network",
          message: String(err),
          status: 0,
          source: "openweather",
        };
      }
      status.value = "error";
    }
  }

  function search(rawQuery: string): void {
    query.value = rawQuery;

    if (debounceTimer !== null) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }

    if (rawQuery.trim().length < MIN_QUERY_LEN) {
      suggestions.value = [];
      status.value = "idle";
      return;
    }

    // Skip duplicate query unless the previous attempt errored (allow re-fetch on retry-by-typing)
    const normalised = rawQuery.trim().toLowerCase();
    if (normalised === lastQuery.value && status.value !== "error") return;

    debounceTimer = setTimeout(() => {
      doSearch(rawQuery.trim());
    }, DEBOUNCE_MS);
  }

  function selectCity(city: GeoCity): boolean {
    if (isDuplicate(city)) return false;
    // Pure validation gate — caller is responsible for calling clear() on success
    return true;
  }

  function clear(): void {
    if (debounceTimer !== null) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    if (currentController) {
      currentController.abort();
      currentController = null;
    }
    query.value = "";
    suggestions.value = [];
    status.value = "idle";
    apiError.value = null;
    lastQuery.value = "";
  }

  function retry(): void {
    if (lastQuery.value) {
      const q = lastQuery.value;
      lastQuery.value = "";
      doSearch(q);
    }
  }

  onUnmounted(() => {
    if (debounceTimer !== null) clearTimeout(debounceTimer);
    if (currentController) currentController.abort();
  });

  return {
    query,
    suggestions,
    status,
    apiError,
    lastQuery,
    search,
    selectCity,
    clear,
    retry,
  };
}
