import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import type { Locale } from "@types";
import en from "./locales/en";
import ar from "./locales/ar";

export const LOCALES: readonly Locale[] = ["en", "ar"] as const;
export const LANGUAGE_STORAGE_KEY = "novela:lang";

const isLocale = (value: unknown): value is Locale => value === "en" || value === "ar";

/** Saved choice first, then the browser language, then English. */
export const detectInitialLocale = (): Locale => {
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (isLocale(saved)) return saved;
  } catch {
    // Storage blocked: fall through to the browser language.
  }
  const browser = typeof navigator !== "undefined" ? navigator.language : "en";
  return browser?.toLowerCase().startsWith("ar") ? "ar" : "en";
};

export const directionOf = (locale: Locale): "ltr" | "rtl" => (locale === "ar" ? "rtl" : "ltr");

/** Keeps `<html lang dir>` in sync so the browser, CSS and screen readers agree. */
export const applyDocumentLocale = (locale: Locale) => {
  if (typeof document === "undefined") return;
  document.documentElement.lang = locale;
  document.documentElement.dir = directionOf(locale);
};

export const initI18n = (locale: Locale = detectInitialLocale()) => {
  if (!i18n.isInitialized) {
    i18n.use(initReactI18next).init({
      resources: { en: { translation: en }, ar: { translation: ar } },
      lng: locale,
      fallbackLng: "en",
      supportedLngs: LOCALES as Locale[],
      interpolation: { escapeValue: false },
      returnNull: false,
      initAsync: false,
    });
    i18n.on("languageChanged", (lng) => {
      if (!isLocale(lng)) return;
      applyDocumentLocale(lng);
      try {
        localStorage.setItem(LANGUAGE_STORAGE_KEY, lng);
      } catch {
        // Not persisted when storage is blocked.
      }
    });
  } else if (i18n.language !== locale) {
    i18n.changeLanguage(locale);
  }
  applyDocumentLocale(locale);
  return i18n;
};

export const currentLocale = (): Locale => (isLocale(i18n.language) ? i18n.language : "en");

export default i18n;
