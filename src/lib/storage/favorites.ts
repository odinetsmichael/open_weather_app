import {
  STORAGE_KEYS,
  type FavoriteCity,
  type AddFavoriteResult,
} from "./types";

let _cache: FavoriteCity[] | null = null;

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function isValidFavoriteCity(v: unknown): v is FavoriteCity {
  if (typeof v !== "object" || v === null) return false;
  const c = v as Record<string, unknown>;
  return (
    typeof c["name"] === "string" &&
    typeof c["lat"] === "number" &&
    Number.isFinite(c["lat"]) &&
    typeof c["lon"] === "number" &&
    Number.isFinite(c["lon"]) &&
    typeof c["country"] === "string" &&
    (c["state"] === undefined || typeof c["state"] === "string")
  );
}

function safeWriteFavorites(data: FavoriteCity[]): unknown {
  try {
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(data));
    _cache = data;
    return null;
  } catch (e) {
    return e;
  }
}

export function loadFavorites(): FavoriteCity[] {
  if (_cache !== null) return _cache;
  const raw = safeRead<unknown>(STORAGE_KEYS.FAVORITES, []);
  const valid = Array.isArray(raw) ? raw.filter(isValidFavoriteCity) : [];
  _cache = valid;
  return valid;
}

export function addFavorite(city: FavoriteCity): AddFavoriteResult {
  const current = loadFavorites();

  if (current.some((f) => f.lat === city.lat && f.lon === city.lon)) {
    return { status: "duplicate" };
  }

  if (current.length >= 5) {
    return { status: "limit_reached" };
  }

  const entry: FavoriteCity = {
    name: city.name,
    lat: city.lat,
    lon: city.lon,
    country: city.country,
    ...(city.state !== undefined ? { state: city.state } : {}),
  };

  const newList = [...current, entry];

  try {
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(newList));
    _cache = newList;
    return { status: "success", favorites: newList };
  } catch (e) {
    return { status: "storage_error", error: e };
  }
}

export function removeFavorite(lat: number, lon: number): boolean {
  const current = loadFavorites();
  const filtered = current.filter((f) => !(f.lat === lat && f.lon === lon));
  if (filtered.length === current.length) return false;
  safeWriteFavorites(filtered);
  return true;
}

export function isFavorite(lat: number, lon: number): boolean {
  return loadFavorites().some((f) => f.lat === lat && f.lon === lon);
}
