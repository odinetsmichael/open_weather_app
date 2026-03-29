/** Rounds celsius to nearest integer and appends °C. e.g. 17.6 → '18°C', -2.6 → '-3°C' */
export function formatTemp(celsius: number): string {
  return Math.round(celsius) + "°C";
}

/** Formats wind speed to one decimal place with m/s unit. e.g. 4 → '4.0 m/s' */
export function formatWindSpeed(ms: number): string {
  return ms.toFixed(1) + " m/s";
}

/**
 * Converts wind bearing (0–360°) to an 8-point compass label.
 * Normalises input first to handle values outside 0–360 range.
 */
export function degToCompass(deg: number): string {
  const labels = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const index = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return labels[index];
}

export function getOWMIconUrl(icon: string): string {
  return `https://openweathermap.org/img/wn/${icon}@2x.png`;
}
