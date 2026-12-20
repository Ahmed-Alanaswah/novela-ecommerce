/**
 * Money helpers. Amounts are handled in integer cents to avoid floating-point
 * drift (e.g. 0.1 + 0.2), then converted back to dollars for display.
 */
import type { Locale } from "@types";

export const CURRENCY = "USD" as const;

export const toCents = (amount: number) => Math.round(amount * 100);
export const fromCents = (cents: number) => cents / 100;

export const lineTotalCents = (unitPrice: number, quantity: number) =>
  toCents(unitPrice) * quantity;

/**
 * Intl locale per UI language. Arabic uses Latin digits, which keeps prices and order
 * numbers consistent across both languages.
 */
export const INTL_LOCALE: Record<Locale, string> = {
  en: "en-US",
  ar: "ar-u-nu-latn",
};

/** Unicode bidi controls (LRM, RLM, ALM, embeddings, isolates). */
const BIDI_CONTROLS = /[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;
const NUMBER_PARTS = new Set(["minusSign", "integer", "group", "decimal", "fraction"]);

const currencyFormatters = new Map<Locale, Intl.NumberFormat>();
const currencyFormatter = (locale: Locale) => {
  let formatter = currencyFormatters.get(locale);
  if (!formatter) {
    formatter = new Intl.NumberFormat(INTL_LOCALE[locale], {
      style: "currency",
      currency: CURRENCY,
      // Arabic has no narrow USD symbol in CLDR; "symbol" gives the unambiguous "US$".
      currencyDisplay: locale === "ar" ? "symbol" : "narrowSymbol",
    });
    currencyFormatters.set(locale, formatter);
  }
  return formatter;
};

/**
 * Formats a USD amount as plain text without bidi control characters:
 * English "$1,234.50", Arabic "US$ 1,234.50" (symbol first, Latin digits).
 *
 * Arabic CLDR output is "\u200F1,234.50 US$": in a right-to-left line the browser
 * reordered it to "$US 1,234.50". Prices are therefore always written as one
 * left-to-right unit and rendered inside an LTR isolate (see `<Price>` and
 * `isolateLtr`), so they read the same in both directions.
 */
export const formatPrice = (amount: number, locale: Locale = "en") => {
  const formatter = currencyFormatter(locale);
  if (locale !== "ar") return formatter.format(amount).replace(BIDI_CONTROLS, "");
  const parts = formatter.formatToParts(amount);
  const symbol = parts.find((p) => p.type === "currency")?.value ?? CURRENCY;
  const number = parts
    .filter((p) => NUMBER_PARTS.has(p.type))
    .map((p) => p.value)
    .join("")
    .replace(BIDI_CONTROLS, "");
  return `${symbol}\u00A0${number}`;
};

/**
 * Wraps text in a left-to-right isolate (LRI … PDI) for use inside translated
 * sentences, where a React element cannot be interpolated.
 */
export const isolateLtr = (text: string) => `\u2066${text}\u2069`;

export const formatDate = (iso: string, locale: Locale = "en") =>
  new Intl.DateTimeFormat(INTL_LOCALE[locale], { dateStyle: "medium" }).format(new Date(iso));
