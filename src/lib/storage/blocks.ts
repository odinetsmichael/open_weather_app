import type { GeoCity } from "@/services/openweather/types";
import { STORAGE_KEYS } from "./types";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface PersistedBlock {
  id: number;
  city: GeoCity;
}

export interface BlocksStorage {
  version: 1;
  blocks: PersistedBlock[];
}

// ─── Schema validation ───────────────────────────────────────────────────────

function isValidGeoCity(v: unknown): v is GeoCity {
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

export function validateBlocksSchema(raw: unknown): raw is BlocksStorage {
  if (typeof raw !== "object" || raw === null) return false;
  const r = raw as Record<string, unknown>;
  return r["version"] === 1 && Array.isArray(r["blocks"]);
}

// ─── Public API ──────────────────────────────────────────────────────────────

export function saveBlocks(
  blocks: Array<{ id: number; city: GeoCity | undefined }>,
): void {
  const toSave: BlocksStorage = {
    version: 1,
    blocks: blocks
      .filter((b): b is { id: number; city: GeoCity } => b.city !== undefined)
      .map((b) => ({ id: b.id, city: b.city })),
  };
  try {
    localStorage.setItem(STORAGE_KEYS.BLOCKS, JSON.stringify(toSave));
  } catch {
    // Storage unavailable (e.g. private browsing) — silently ignore
  }
}

export function loadBlocks(): PersistedBlock[] | null {
  let raw: unknown;
  try {
    const str = localStorage.getItem(STORAGE_KEYS.BLOCKS);
    if (str === null) return null; // key absent → first visit
    raw = JSON.parse(str);
  } catch {
    return null; // malformed JSON → first visit
  }

  if (!validateBlocksSchema(raw)) return null; // wrong version → first visit

  return raw.blocks.filter(
    (b): b is PersistedBlock =>
      typeof b === "object" &&
      b !== null &&
      typeof (b as unknown as Record<string, unknown>)["id"] === "number" &&
      isValidGeoCity((b as unknown as Record<string, unknown>)["city"]),
  );
}
