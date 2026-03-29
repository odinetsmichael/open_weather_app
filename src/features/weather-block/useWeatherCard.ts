import { ref, computed, watch, onUnmounted, type Ref } from "vue";
import type { ComputedRef } from "vue";
import type {
  CurrentWeather,
  ApiError,
  GeoCity,
} from "@/services/openweather/types";
import { isApiError } from "@/services/openweather/types";
import { fetchCurrentWeather } from "@/services/openweather/weather";
import { useFavorites } from "@/composables/useFavorites";

export type WeatherStatus = "idle" | "loading" | "loaded" | "error";

export type FavAlert = "limit_reached" | "storage_error" | "duplicate" | null;

interface UseWeatherCardOptions {
  city: Ref<GeoCity | null>;
  locale: Ref<string>;
}

interface UseWeatherCardReturn {
  weather: Ref<CurrentWeather | null>;
  status: Ref<WeatherStatus>;
  apiError: Ref<ApiError | null>;
  isFav: ComputedRef<boolean>;
  favAlert: Ref<FavAlert>;
  fetch: () => Promise<void>;
  toggleFavorite: () => void;
}

export function useWeatherCard({
  city,
  locale,
}: UseWeatherCardOptions): UseWeatherCardReturn {
  const weather = ref<CurrentWeather | null>(null);
  const status = ref<WeatherStatus>("idle");
  const apiError = ref<ApiError | null>(null);
  const favAlert = ref<FavAlert>(null);

  const { isFavorite, addFavorite, removeFavorite } = useFavorites();

  const isFav = computed(() => (city.value ? isFavorite(city.value) : false));

  let currentController: AbortController | null = null;
  let alertTimerId: ReturnType<typeof setTimeout> | null = null;

  async function fetch(): Promise<void> {
    const currentCity = city.value;

    if (currentCity === null) {
      status.value = "idle";
      weather.value = null;
      apiError.value = null;
      return;
    }

    if (currentController) currentController.abort();
    currentController = new AbortController();
    const capturedController = currentController;

    status.value = "loading";
    weather.value = null;
    apiError.value = null;

    try {
      const data = await fetchCurrentWeather(
        currentCity.lat,
        currentCity.lon,
        locale.value,
      );
      if (capturedController !== currentController) return;

      if (
        city.value === null ||
        city.value.lat !== currentCity.lat ||
        city.value.lon !== currentCity.lon
      )
        return;

      weather.value = data;
      status.value = "loaded";
    } catch (err: unknown) {
      if (capturedController !== currentController) return;

      if (
        city.value === null ||
        city.value.lat !== currentCity.lat ||
        city.value.lon !== currentCity.lon
      )
        return;

      apiError.value = isApiError(err) ? err : null;
      status.value = "error";
    }
  }

  function setFavAlert(kind: NonNullable<FavAlert>): void {
    if (alertTimerId) clearTimeout(alertTimerId);
    favAlert.value = kind;
    alertTimerId = setTimeout(() => {
      favAlert.value = null;
      alertTimerId = null;
    }, 3000);
  }

  function toggleFavorite(): void {
    const currentCity = city.value;
    if (!currentCity) return;

    if (isFav.value) {
      removeFavorite(currentCity);
      return;
    }

    const result = addFavorite(currentCity);

    switch (result.status) {
      case "success":
        break;
      case "duplicate":
        setFavAlert("duplicate");
        break;
      case "limit_reached":
        setFavAlert("limit_reached");
        break;
      case "storage_error":
        setFavAlert("storage_error");
        break;
    }
  }

  const round = (n: number) => Math.round(n * 10000) / 10000;

  watch(
    [city, locale],
    ([newCity, newLocale], [oldCity, oldLocale]) => {
      if (newCity === null) {
        if (currentController) currentController.abort();
        status.value = "idle";
        weather.value = null;
        apiError.value = null;
        if (alertTimerId) {
          clearTimeout(alertTimerId);
          alertTimerId = null;
          favAlert.value = null;
        }
        return;
      }

      const sameCity =
        oldCity !== null &&
        oldCity !== undefined &&
        round(newCity.lat) === round(oldCity.lat) &&
        round(newCity.lon) === round(oldCity.lon);

      if (sameCity) {
        if (newLocale === oldLocale) return;
        fetch();
        return;
      }

      if (alertTimerId) {
        clearTimeout(alertTimerId);
        alertTimerId = null;
        favAlert.value = null;
      }

      fetch();
    },
    { immediate: true },
  );

  onUnmounted(() => {
    if (currentController) currentController.abort();
    if (alertTimerId) clearTimeout(alertTimerId);
  });

  return { weather, status, apiError, isFav, favAlert, fetch, toggleFavorite };
}
