import en from "./en";
import uk from "./uk";

export type Locale = "en" | "uk";

const locales: Record<Locale, Record<string, string>> = { en, uk };

let currentLocale: Locale = "en";

export function setLocale(locale: Locale): void {
  currentLocale = locale;
}

export function getLocale(): Locale {
  return currentLocale;
}

export function t(
  key: string,
  params?: Record<string, string | number>,
): string {
  let str = locales[currentLocale][key] ?? key;
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      str = str.replace(`{${k}}`, String(v));
    });
  }
  return str;
}
