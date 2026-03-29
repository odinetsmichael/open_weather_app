import {
  ref,
  computed,
  watch,
  onUnmounted,
  type Ref,
  type ComputedRef,
} from "vue";
import type {
  GeoCity,
  ApiError,
  ForecastEntry,
} from "@/services/openweather/types";
import { isApiError } from "@/services/openweather/types";
import { fetchForecast } from "@/services/openweather/forecast";
import type {
  ForecastPoint,
  DayAggregation,
  ChartMode,
} from "@/lib/chart/types";
import type { DayNightMode } from "@/lib/storage/types";
import {
  groupByToday,
  groupBy5Day,
  filterByDayNight,
} from "./forecastTransform";
import { t } from "@/lib/i18n";

interface UseForecastChartOptions {
  city: Ref<GeoCity | undefined>;
  locale: Ref<string>;
  dayNight?: Ref<DayNightMode>;
}

interface UseForecastChartReturn {
  mode: Ref<ChartMode>;
  dayNight: Ref<DayNightMode>;
  isLoading: Ref<boolean>;
  error: Ref<ApiError | null>;
  todayPoints: ComputedRef<ForecastPoint[]>;
  fiveDayPoints: ComputedRef<DayAggregation[]>;
  retry: () => void;
}

export function useForecastChart({
  city,
  locale,
  dayNight: dayNightOption,
}: UseForecastChartOptions): UseForecastChartReturn {
  const mode = ref<ChartMode>("today");
  const dayNight = dayNightOption ?? ref<DayNightMode>("day");
  const isLoading = ref(false);
  const error = ref<ApiError | null>(null);
  const rawEntries = ref<ForecastEntry[]>([]);

  let currentController: AbortController | null = null;

  const todayPoints = computed<ForecastPoint[]>(() =>
    groupByToday(filterByDayNight(rawEntries.value, dayNight.value)),
  );

  const fiveDayPoints = computed<DayAggregation[]>(() => {
    void locale.value;
    const dayLabels = [
      t("chart.days.sun"),
      t("chart.days.mon"),
      t("chart.days.tue"),
      t("chart.days.wed"),
      t("chart.days.thu"),
      t("chart.days.fri"),
      t("chart.days.sat"),
    ];
    return groupBy5Day(
      filterByDayNight(rawEntries.value, dayNight.value),
      dayLabels,
    );
  });

  async function doFetch(): Promise<void> {
    const currentCity = city.value;
    if (!currentCity) {
      rawEntries.value = [];
      error.value = null;
      isLoading.value = false;
      return;
    }

    if (currentController) currentController.abort();
    currentController = new AbortController();
    const controller = currentController;

    isLoading.value = true;
    error.value = null;

    const result = await fetchForecast(
      currentCity.lat,
      currentCity.lon,
      locale.value,
      controller.signal,
    );

    if (controller !== currentController) return;

    isLoading.value = false;

    if (isApiError(result)) {
      if (!controller.signal.aborted) {
        error.value = result;
      }
      rawEntries.value = [];
    } else {
      rawEntries.value = result;
    }
  }

  function retry(): void {
    doFetch();
  }

  watch(
    [city, locale],
    ([newCity], [oldCity]) => {
      if (
        newCity &&
        oldCity &&
        (newCity.lat !== oldCity.lat || newCity.lon !== oldCity.lon)
      ) {
        mode.value = "today";
      }
      doFetch();
    },
    { immediate: true },
  );

  onUnmounted(() => {
    if (currentController) currentController.abort();
  });

  return {
    mode,
    dayNight,
    isLoading,
    error,
    todayPoints,
    fiveDayPoints,
    retry,
  };
}
