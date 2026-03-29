// ─── Public domain types ─────────────────────────────────────────────────────

export interface ApiError {
  /** Discriminant confirming this object is an ApiError */
  readonly code: "API_ERROR";
  readonly kind: "network" | "http" | "json_parse" | "validation";
  message: string;
  status: number;
  source: "openweather" | "geolocation";
}

export function isApiError(err: unknown): err is ApiError {
  return (
    typeof err === "object" &&
    err !== null &&
    (err as ApiError).code === "API_ERROR"
  );
}

export interface CurrentWeather {
  cityName: string;
  country: string;
  lat: number;
  lon: number;
  temp: number;
  feelsLike: number;
  tempMin: number;
  tempMax: number;
  humidity: number;
  windSpeed: number;
  windDeg: number;
  conditionId: number;
  conditionMain: string;
  conditionDescription: string;
  icon: string;
  dt: number;
}

export interface ForecastEntry {
  dt: number;
  dtTxt: string;
  temp: number;
  feelsLike: number;
  tempMin: number;
  tempMax: number;
  humidity: number;
  windSpeed: number;
  icon: string;
  conditionDescription: string;
  period: "day" | "night";
}

export interface GeoCity {
  name: string;
  lat: number;
  lon: number;
  country: string;
  state?: string;
}

// ─── Internal raw OWM shapes (not re-exported from barrel) ───────────────────

export interface OWMWeatherCondition {
  id: number;
  main: string;
  description: string;
  icon: string;
}

export interface OWMCurrentResponse {
  name: string;
  coord: { lat: number; lon: number };
  sys: { country: string };
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    humidity: number;
  };
  wind: { speed: number; deg: number };
  weather: OWMWeatherCondition[];
  dt: number;
}

export interface OWMForecastItem {
  dt: number;
  dt_txt: string;
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    humidity: number;
  };
  wind: { speed: number };
  weather: OWMWeatherCondition[];
}

export interface OWMForecastResponse {
  list: OWMForecastItem[];
}

export interface OWMGeoItem {
  name: string;
  lat: number;
  lon: number;
  country: string;
  state?: string;
}
