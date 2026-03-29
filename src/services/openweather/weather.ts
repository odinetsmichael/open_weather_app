import { apiFetch, API_KEY } from "./http";
import type { CurrentWeather, OWMCurrentResponse } from "./types";

export async function fetchCurrentWeather(
  lat: number,
  lon: number,
  locale: string = "en",
): Promise<CurrentWeather> {
  const params = new URLSearchParams({
    lat: String(lat),
    lon: String(lon),
    appid: API_KEY,
    units: "metric",
    lang: locale,
  });
  const url = `https://api.openweathermap.org/data/2.5/weather?${params}`;

  const raw = await apiFetch<OWMCurrentResponse>(url, "openweather");

  const condition = raw.weather[0];

  return {
    cityName: raw.name,
    country: raw.sys.country,
    lat: raw.coord.lat,
    lon: raw.coord.lon,
    temp: raw.main.temp,
    feelsLike: raw.main.feels_like,
    tempMin: raw.main.temp_min,
    tempMax: raw.main.temp_max,
    humidity: raw.main.humidity,
    windSpeed: raw.wind.speed,
    windDeg: raw.wind.deg,
    conditionId: condition.id,
    conditionMain: condition.main,
    conditionDescription: condition.description,
    icon: condition.icon,
    dt: raw.dt,
  };
}
