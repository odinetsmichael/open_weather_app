import type { Locale } from "@/lib/i18n";

// Re-export so callers can import Locale from this layer if convenient.
export type { Locale };

export interface FavoriteCity {
  name: string;
  lat: number;
  lon: number;
  country: string;
  state?: string;
}

export type AddFavoriteResult =
  | { status: "success"; favorites: FavoriteCity[] }
  | { status: "duplicate" }
  | { status: "limit_reached" }
  | { status: "storage_error"; error: unknown };

export type DayNightMode = "day" | "night";

export const STORAGE_KEYS = {
  FAVORITES: "wtw_favorites",
  LOCALE: "wtw_locale",
  BLOCKS: "wtw_blocks",
  BLOCK_MODE: (blockId: string): string => `wtw_block_${blockId}`,
} as const;
