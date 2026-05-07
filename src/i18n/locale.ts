export type Locale = "en" | "zh";

export const LOCALE_STORAGE_KEY = "fitquest_locale";

export function parseLocale(raw: string | null): Locale {
  return raw === "zh" ? "zh" : "en";
}
