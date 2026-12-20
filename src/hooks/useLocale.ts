import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import type { Locale, LocalizedText } from "@types";
import { directionOf } from "@i18n/index";
import { formatDate, formatPrice } from "@utils/money";

/** Current language plus locale-aware helpers for API data and formatting. */
const useLocale = () => {
  const { i18n } = useTranslation();
  const locale: Locale = i18n.language === "ar" ? "ar" : "en";

  const pick = useCallback((text: LocalizedText) => text[locale] || text.en, [locale]);
  const price = useCallback((amount: number) => formatPrice(amount, locale), [locale]);
  const date = useCallback((iso: string) => formatDate(iso, locale), [locale]);
  const setLocale = useCallback((next: Locale) => i18n.changeLanguage(next), [i18n]);

  return useMemo(
    () => ({ locale, dir: directionOf(locale), pick, price, date, setLocale }),
    [locale, pick, price, date, setLocale]
  );
};

export default useLocale;
