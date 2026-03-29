import type { ApiError } from "@/services/openweather/types";
import type { DetectedLocation, IpapiResponse } from "./types";

const _geoUrl = import.meta.env.VITE_GEOLOCATION_URL as string | undefined;

if (!_geoUrl) {
  throw new Error(
    "[geolocation] VITE_GEOLOCATION_URL is not set. " +
      "Add it to your .env file before starting the app.",
  );
}

const GEO_URL: string = _geoUrl;

function makeGeoError(
  kind: ApiError["kind"],
  message: string,
  status: number,
): ApiError {
  return { code: "API_ERROR", kind, message, status, source: "geolocation" };
}

export async function detectCity(
  signal?: AbortSignal,
): Promise<DetectedLocation> {
  let response: Response;
  try {
    response = await fetch(GEO_URL, signal ? { signal } : undefined);
  } catch (err) {
    throw makeGeoError(
      "network",
      err instanceof Error ? err.message : "Network error",
      0,
    );
  }

  if (!response.ok) {
    throw makeGeoError(
      "http",
      `HTTP error ${response.status}`,
      response.status,
    );
  }

  let raw: IpapiResponse;
  try {
    raw = (await response.json()) as IpapiResponse;
  } catch {
    throw makeGeoError("json_parse", "Invalid JSON", 0);
  }

  if (
    !raw.city ||
    raw.latitude === null ||
    raw.latitude === undefined ||
    raw.longitude === null ||
    raw.longitude === undefined ||
    !raw.country_code
  ) {
    throw makeGeoError(
      "validation",
      "IP geolocation response is missing required location fields",
      0,
    );
  }

  return {
    city: raw.city,
    lat: raw.latitude,
    lon: raw.longitude,
    country: raw.country_code,
  };
}
