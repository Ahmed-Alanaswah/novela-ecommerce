import { describe, expect, it } from "vitest";
import en from "./locales/en";
import ar from "./locales/ar";
import i18n, { applyDocumentLocale, detectInitialLocale, directionOf, LANGUAGE_STORAGE_KEY } from "./index";

const PLURAL = /_(zero|one|two|few|many|other)$/;
const flatten = (obj: object, prefix = ""): Record<string, string> =>
  Object.entries(obj).reduce<Record<string, string>>((acc, [k, v]) => {
    if (typeof v === "string") acc[`${prefix}${k}`] = v;
    else Object.assign(acc, flatten(v as object, `${prefix}${k}.`));
    return acc;
  }, {});

describe("translations", () => {
  const enKeys = flatten(en);
  const arKeys = flatten(ar);
  const base = (keys: object) => new Set(Object.keys(keys).map((k) => k.replace(PLURAL, "")));

  it("Arabic covers every English key and adds no unknown keys", () => {
    expect([...base(arKeys)].sort()).toEqual([...base(enKeys)].sort());
  });

  it("has no empty strings", () => {
    for (const [key, value] of [...Object.entries(enKeys), ...Object.entries(arKeys)]) {
      expect(value.trim(), key).not.toBe("");
    }
  });

  it("gives every Arabic plural all six CLDR forms", () => {
    const plurals = Object.keys(arKeys).filter((k) => k.endsWith("_other")).map((k) => k.replace(/_other$/, ""));
    expect(plurals.length).toBeGreaterThan(0);
    for (const key of plurals) {
      for (const form of ["zero", "one", "two", "few", "many", "other"]) {
        expect(arKeys, `${key}_${form}`).toHaveProperty([`${key}_${form}`]);
      }
    }
  });

  it("keeps interpolation variables identical across languages", () => {
    const vars = (s: string) => (s.match(/{{\w+}}/g) ?? []).sort().join(",");
    for (const [key, value] of Object.entries(enKeys)) {
      if (PLURAL.test(key)) continue;
      expect(vars(arKeys[key] ?? ""), key).toBe(vars(value));
    }
  });

  it("selects Arabic plural forms", async () => {
    await i18n.changeLanguage("ar");
    expect(i18n.t("cart.items", { count: 1 })).toBe("قطعة واحدة");
    expect(i18n.t("cart.items", { count: 2 })).toBe("قطعتان");
    expect(i18n.t("cart.items", { count: 3 })).toBe("3 قطع");
    expect(i18n.t("cart.items", { count: 11 })).toBe("11 قطعة");
    await i18n.changeLanguage("en");
  });
});

describe("document language and direction", () => {
  it("maps languages to text direction", () => {
    expect(directionOf("ar")).toBe("rtl");
    expect(directionOf("en")).toBe("ltr");
  });

  it("sets <html lang dir> and persists the choice", async () => {
    await i18n.changeLanguage("ar");
    expect(document.documentElement).toHaveAttribute("lang", "ar");
    expect(document.documentElement).toHaveAttribute("dir", "rtl");
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe("ar");
    expect(detectInitialLocale()).toBe("ar");
    await i18n.changeLanguage("en");
    applyDocumentLocale("en");
    expect(document.documentElement).toHaveAttribute("dir", "ltr");
  });

  it("ignores a tampered stored value", () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, "<script>");
    expect(["en", "ar"]).toContain(detectInitialLocale());
  });
});
