import { apiFetch, API_KEY } from "./http";
import type { GeoCity, OWMGeoItem } from "./types";

export async function searchCities(
  query: string,
  signal?: AbortSignal,
): Promise<GeoCity[]> {
  if (!query.trim()) return [];

  const params = new URLSearchParams({
    q: query,
    limit: "5",
    appid: API_KEY,
  });
  const url = `https://api.openweathermap.org/geo/1.0/direct?${params}`;

  const raw = await apiFetch<OWMGeoItem[]>(url, "openweather", signal);

  return raw.map((item) => ({
    name: item.name,
    lat: item.lat,
    lon: item.lon,
    country: item.country,
    ...(item.state !== undefined ? { state: item.state } : {}),
  }));
}
