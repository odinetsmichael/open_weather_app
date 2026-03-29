import { STORAGE_KEYS } from "./types";
import type { DayNightMode } from "./types";
import type { ChartMode } from "../chart/types";

export interface BlockModeState {
  chartMode: ChartMode;
  dayNight: DayNightMode;
}

const DEFAULT_STATE: BlockModeState = { chartMode: "today", dayNight: "day" };

export function saveBlockMode(blockId: number, state: BlockModeState): void {
  try {
    localStorage.setItem(
      STORAGE_KEYS.BLOCK_MODE(blockId.toString()),
      JSON.stringify(state),
    );
  } catch {
    // storage unavailable — silently ignore
  }
}

export function loadBlockMode(blockId: number): BlockModeState {
  try {
    const raw = localStorage.getItem(
      STORAGE_KEYS.BLOCK_MODE(blockId.toString()),
    );
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    if (typeof parsed === "string") {
      return {
        chartMode: parsed === "5day" ? "5day" : "today",
        dayNight: "day",
      };
    }
    if (typeof parsed === "object" && parsed !== null) {
      return {
        chartMode: parsed.chartMode === "5day" ? "5day" : "today",
        dayNight: parsed.dayNight === "night" ? "night" : "day",
      };
    }
  } catch {
    /* ignore */
  }
  return DEFAULT_STATE;
}
