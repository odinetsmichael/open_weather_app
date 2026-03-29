import { shallowRef } from "vue";
import type { ShallowRef } from "vue";
import type { GeoCity } from "@/services/openweather/types";
import type { AddFavoriteResult } from "@/lib/storage/types";
import {
  loadFavorites,
  addFavorite as storageAdd,
  removeFavorite as storageRemove,
} from "@/lib/storage/favorites";

const _favorites: ShallowRef<GeoCity[]> =
  shallowRef<GeoCity[]>(loadFavorites());

const round = (n: number) => Math.round(n * 10000) / 10000;

function isFavorite(city: GeoCity): boolean {
  return _favorites.value.some(
    (f) => round(f.lat) === round(city.lat) && round(f.lon) === round(city.lon),
  );
}

function addFavorite(city: GeoCity): AddFavoriteResult {
  if (isFavorite(city)) {
    return { status: "duplicate" };
  }
  if (_favorites.value.length >= 5) {
    return { status: "limit_reached" };
  }
  const result = storageAdd({
    name: city.name,
    lat: city.lat,
    lon: city.lon,
    country: city.country,
    ...(city.state !== undefined ? { state: city.state } : {}),
  });
  if (result.status === "success") {
    _favorites.value = loadFavorites();
  }
  return result;
}

function removeFavorite(city: GeoCity): void {
  storageRemove(city.lat, city.lon);
  _favorites.value = loadFavorites();
}

export function useFavorites() {
  return { favorites: _favorites, isFavorite, addFavorite, removeFavorite };
}
