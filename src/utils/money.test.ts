import { describe, expect, it } from "vitest";
import { formatPrice, fromCents, isolateLtr, lineTotalCents, toCents } from "./money";

const BIDI_CONTROLS = /[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/;

describe("money helpers", () => {
  it("sums prices in cents without floating-point drift", () => {
    expect(0.1 + 0.2).not.toBe(0.3);
    expect(fromCents(toCents(0.1) + toCents(0.2))).toBe(0.3);
    expect(fromCents(lineTotalCents(19.99, 3))).toBe(59.97);
  });

  it("formats every amount as USD", () => {
    expect(formatPrice(1234.5)).toBe("$1,234.50");
  });
});

describe("locale-aware prices", () => {
  it("formats English prices with the narrow dollar sign", () => {
    expect(formatPrice(1234.5, "en")).toBe("$1,234.50");
    expect(formatPrice(0, "en")).toBe("$0.00");
  });

  it("formats Arabic prices as 'US$' then Latin digits, in one left-to-right unit", () => {
    // Regression (Phase 3, M1): CLDR gives "\u200F89.00 US$", which a right-to-left
    // line displayed as "$US 89.00".
    expect(formatPrice(89, "ar")).toBe("US$\u00A089.00");
    expect(formatPrice(1234.5, "ar")).toBe("US$\u00A01,234.50");
    expect(formatPrice(1234.5, "ar")).not.toMatch(/[٠-٩]/); // no Arabic-Indic digits
  });

  it("never emits bidi control characters", () => {
    for (const locale of ["en", "ar"] as const) {
      for (const amount of [0, 9.5, 89, 1234.5, -12]) {
        expect(formatPrice(amount, locale)).not.toMatch(BIDI_CONTROLS);
      }
    }
  });

  it("wraps text in a left-to-right isolate for translated sentences", () => {
    expect(isolateLtr("US$\u00A089.00")).toBe("\u2066US$\u00A089.00\u2069");
  });
});
