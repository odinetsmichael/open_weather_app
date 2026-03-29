import { apiFetch, API_KEY } from "./http";
import type { ForecastEntry, OWMForecastResponse, ApiError } from "./types";
import { isApiError } from "./types";

function classifyPeriod(dtTxt: string): "day" | "night" {
  const timePart = dtTxt.slice(11, 16);
  return timePart >= "09:00" && timePart <= "18:00" ? "day" : "night";
}

export async function fetchForecast(
  lat: number,
  lon: number,
  locale: string = "en",
  signal?: AbortSignal,
): Promise<ForecastEntry[] | ApiError> {
  const params = new URLSearchParams({
    lat: String(lat),
    lon: String(lon),
    appid: API_KEY,
    units: "metric",
    lang: locale,
    cnt: "40",
  });
  const url = `https://api.openweathermap.org/data/2.5/forecast?${params}`;
  try {
    const raw = await apiFetch<OWMForecastResponse>(url, "openweather", signal);
    return raw.list.map((item) => {
      const condition = item.weather[0];
      return {
        dt: item.dt,
        dtTxt: item.dt_txt,
        temp: item.main.temp,
        feelsLike: item.main.feels_like,
        tempMin: item.main.temp_min,
        tempMax: item.main.temp_max,
        humidity: item.main.humidity,
        windSpeed: item.wind.speed,
        icon: condition.icon,
        conditionDescription: condition.description,
        period: classifyPeriod(item.dt_txt),
      };
    });
  } catch (err: unknown) {
    if (isApiError(err)) return err;
    return {
      code: "API_ERROR",
      kind: "network",
      message: err instanceof Error ? err.message : "Network error",
      status: 0,
      source: "openweather",
    };
  }
}
