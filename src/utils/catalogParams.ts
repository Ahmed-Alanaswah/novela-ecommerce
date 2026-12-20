import type { TProductQuery, TProductSort } from "@types";

/**
 * The shop's filters live in the URL (shareable, back/forward friendly):
 *   /shop/:category?q=linen&min=20&max=120&sort=price-asc&new=1
 * Invalid values are ignored rather than sent to the API.
 */
export const SORTS: readonly TProductSort[] = ["featured", "newest", "price-asc", "price-desc"];
export const CATEGORY_SLUG = /^[a-z][a-z-]{0,30}$/;
export const MAX_PRICE = 100_000;

export type CatalogFilters = {
  category?: string;
  q: string;
  min?: number;
  max?: number;
  sort: TProductSort;
  isNew: boolean;
};

const readPrice = (value: string | null) => {
  if (value === null || value.trim() === "") return undefined;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 && n <= MAX_PRICE ? Math.floor(n) : undefined;
};

const isSort = (value: string | null): value is TProductSort =>
  value !== null && (SORTS as readonly string[]).includes(value);

export const readCatalogFilters = (params: URLSearchParams, category?: string): CatalogFilters => ({
  category,
  q: (params.get("q") ?? "").trim().slice(0, 80),
  min: readPrice(params.get("min")),
  max: readPrice(params.get("max")),
  sort: isSort(params.get("sort")) ? (params.get("sort") as TProductSort) : "featured",
  isNew: params.get("new") === "1",
});

export const hasPriceConflict = (f: Pick<CatalogFilters, "min" | "max">) =>
  f.min !== undefined && f.max !== undefined && f.min > f.max;

/** API query for the filters; price bounds are dropped while they conflict. */
export const toProductQuery = (f: CatalogFilters): TProductQuery => {
  const query: TProductQuery = {};
  if (f.category) query.category = f.category;
  if (f.q) query.q = f.q;
  if (!hasPriceConflict(f)) {
    if (f.min !== undefined) query.minPrice = f.min;
    if (f.max !== undefined) query.maxPrice = f.max;
  }
  if (f.sort !== "featured") query.sort = f.sort;
  if (f.isNew) query.isNew = true;
  return query;
};

/** Returns new search params with `changes` applied (undefined/empty removes a key). */
export const withParams = (
  params: URLSearchParams,
  changes: Partial<Record<"q" | "min" | "max" | "sort" | "new", string | number | undefined>>
) => {
  const next = new URLSearchParams(params);
  for (const [key, value] of Object.entries(changes)) {
    if (value === undefined || value === "" || (key === "sort" && value === "featured")) next.delete(key);
    else next.set(key, String(value));
  }
  return next;
};

export const countActiveFilters = (f: CatalogFilters) =>
  [f.category, f.q, f.min, f.max, f.isNew || undefined].filter((v) => v !== undefined && v !== "").length;
