import type { ForecastEntry } from "@/services/openweather/types";
import type { ForecastPoint, DayAggregation } from "@/lib/chart/types";
import type { DayNightMode } from "@/lib/storage/types";

const DAY_HOURS = ["06:", "09:", "12:", "15:"];
const NIGHT_HOURS = ["00:", "03:", "18:", "21:"];

export function filterByDayNight(
  entries: ForecastEntry[],
  dayNight: DayNightMode,
): ForecastEntry[] {
  const hours = dayNight === "day" ? DAY_HOURS : NIGHT_HOURS;
  const filtered = entries.filter((e) =>
    hours.some((h) => e.dtTxt.includes(` ${h}`)),
  );
  return filtered.length > 0 ? filtered : entries;
}

export function groupByToday(entries: ForecastEntry[]): ForecastPoint[] {
  const todayDate = new Date().toISOString().slice(0, 10);
  return entries
    .filter((e) => e.dtTxt.startsWith(todayDate))
    .map((e) => ({
      hour: e.dtTxt.slice(11, 16),
      temp: e.temp,
      tempMin: e.tempMin,
      tempMax: e.tempMax,
      conditionDescription: e.conditionDescription,
      dt: e.dt,
    }));
}

export function groupBy5Day(
  entries: ForecastEntry[],
  dayLabels: string[],
): DayAggregation[] {
  interface DayAccum {
    temps: number[];
    mins: number[];
    maxes: number[];
    dt: number;
    dayIndex: number;
  }
  const dayMap = new Map<string, DayAccum>();

  for (const e of entries) {
    const dateKey = e.dtTxt.slice(0, 10);
    const date = new Date(dateKey + "T00:00:00Z");
    const dayIndex = date.getUTCDay();
    if (!dayMap.has(dateKey)) {
      dayMap.set(dateKey, {
        temps: [],
        mins: [],
        maxes: [],
        dt: e.dt,
        dayIndex,
      });
    }
    const day = dayMap.get(dateKey)!;
    day.temps.push(e.temp);
    day.mins.push(e.tempMin);
    day.maxes.push(e.tempMax);
  }

  return Array.from(dayMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(0, 5)
    .map(([, d]) => ({
      label: dayLabels[d.dayIndex] ?? String(d.dayIndex),
      avgTemp: d.temps.reduce((s, v) => s + v, 0) / d.temps.length,
      minTemp: Math.min(...d.mins),
      maxTemp: Math.max(...d.maxes),
      dt: d.dt,
    }));
}
