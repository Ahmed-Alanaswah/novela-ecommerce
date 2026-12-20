import { describe, expect, it } from "vitest";
import { countActiveFilters, hasPriceConflict, readCatalogFilters, toProductQuery, withParams } from "./catalogParams";

const read = (search: string, category?: string) => readCatalogFilters(new URLSearchParams(search), category);

describe("catalog URL parameters", () => {
  it("reads every filter from the URL", () => {
    expect(read("q=linen&min=20&max=120&sort=price-asc&new=1", "women")).toEqual({
      category: "women",
      q: "linen",
      min: 20,
      max: 120,
      sort: "price-asc",
      isNew: true,
    });
  });

  it("ignores invalid values instead of sending them to the API", () => {
    expect(read("min=-5&max=abc&sort=random&new=yes")).toEqual({
      category: undefined,
      q: "",
      min: undefined,
      max: undefined,
      sort: "featured",
      isNew: false,
    });
    expect(read(`q=${"x".repeat(200)}`).q).toHaveLength(80);
  });

  it("drops conflicting price bounds from the API query", () => {
    const filters = read("min=100&max=10&q=coat");
    expect(hasPriceConflict(filters)).toBe(true);
    expect(toProductQuery(filters)).toEqual({ q: "coat" });
  });

  it("omits defaults from the API query", () => {
    expect(toProductQuery(read(""))).toEqual({});
    expect(toProductQuery(read("sort=newest&new=1", "kids"))).toEqual({ category: "kids", sort: "newest", isNew: true });
  });

  it("updates and removes parameters", () => {
    const next = withParams(new URLSearchParams("q=a&sort=newest&min=5"), { q: undefined, sort: "featured", max: 50 });
    expect(next.toString()).toBe("min=5&max=50");
  });

  it("counts active filters (sorting is not a filter)", () => {
    expect(countActiveFilters(read("q=a&min=1&sort=newest&new=1", "men"))).toBe(4);
    expect(countActiveFilters(read("sort=price-desc"))).toBe(0);
  });
});
// Locale-aware price formatting is tested in money.test.ts.
