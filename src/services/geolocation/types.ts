// ─── Public domain type ──────────────────────────────────────────────────────

export interface DetectedLocation {
  city: string;
  lat: number;
  lon: number;
  country: string;
}

// ─── Internal raw ipapi shape (not re-exported from barrel) ─────────────────

export interface IpapiResponse {
  city: string | null;
  latitude: number | null;
  longitude: number | null;
  country_code: string | null;
  [key: string]: unknown;
}
