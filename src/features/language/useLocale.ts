import { ref } from "vue";
import type { Locale } from "@/lib/i18n";
import { setLocale } from "@/lib/i18n";

const STORAGE_KEY = "wtw_locale";
const VALID: Locale[] = ["en", "uk"];

function readStoredLocale(): Locale {
  try {
    const stored = localStorage.getItem(STORAGE_KEY) as Locale | null;
    return stored && VALID.includes(stored) ? stored : "en";
  } catch {
    return "en";
  }
}

const locale = ref<Locale>(readStoredLocale());
setLocale(locale.value);

export function useLocale() {
  function changeLocale(value: Locale): void {
    locale.value = value;
    setLocale(value);
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // localStorage unavailable — silently ignore
    }
  }

  return { locale, changeLocale };
}
