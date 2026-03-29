import type { Locale } from "@/lib/i18n";
import { STORAGE_KEYS } from "./types";

function safeReadString(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeWriteString(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // storage unavailable — silently ignore
  }
}

export function loadLocale(): Locale {
  const raw = safeReadString(STORAGE_KEYS.LOCALE);
  if (raw === "en" || raw === "uk") return raw;
  return "en";
}

export function saveLocale(locale: Locale): void {
  safeWriteString(STORAGE_KEYS.LOCALE, locale);
}

export function clearAllStorage(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.FAVORITES);
    localStorage.removeItem(STORAGE_KEYS.LOCALE);
    const blockKeys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k !== null && k.startsWith("wtw_block_")) {
        blockKeys.push(k);
      }
    }
    blockKeys.forEach((k) => localStorage.removeItem(k));
  } catch {
    // storage unavailable — silently ignore
  }
}
