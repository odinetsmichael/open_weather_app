export interface ForecastPoint {
  hour: string; // "09:00"
  temp: number;
  tempMin: number;
  tempMax: number;
  conditionDescription: string;
  dt: number;
}

export interface DayAggregation {
  label: string; // "Mon", "Tue", etc
  avgTemp: number;
  minTemp: number;
  maxTemp: number;
  dt: number;
}

export type ChartMode = "today" | "5day";
