import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import { SearchX, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@components/ui/button";
import { NativeSelect } from "@components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@components/ui/sheet";
import ProductGrid from "@components/ecommerce/ProductGrid";
import FilterPanel from "@components/catalog/FilterPanel";
import { EmptyState, ErrorState, ProductGridSkeleton } from "@components/feedback";
import useCategories from "@hooks/useCategories";
import useProducts from "@hooks/useProducts";
import useLocale from "@hooks/useLocale";
import usePageTitle from "@hooks/usePageTitle";
import { countActiveFilters, readCatalogFilters, SORTS, toProductQuery, withParams } from "@utils/catalogParams";
import { cn } from "@lib/utils";
import type { TProductSort } from "@types";

const sortKey: Record<TProductSort, "shop.sortFeatured" | "shop.sortNewest" | "shop.sortPriceAsc" | "shop.sortPriceDesc"> = {
  featured: "shop.sortFeatured",
  newest: "shop.sortNewest",
  "price-asc": "shop.sortPriceAsc",
  "price-desc": "shop.sortPriceDesc",
};

/** Errors a new attempt cannot fix (the URL or the demo API itself is the problem). */
const NOT_RETRYABLE = new Set(["CATEGORY_NOT_FOUND", "VALIDATION_ERROR", "MOCK_API_UNAVAILABLE"]);

const Shop = () => {
  const { t } = useTranslation();
  const { pick } = useLocale();
  const navigate = useNavigate();
  const { category } = useParams();
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => readCatalogFilters(params, category), [params, category]);
  const query = useMemo(() => toProductQuery(filters), [filters]);
  const { records, loading, error, retry } = useProducts(query);
  const categories = useCategories();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const current = categories.records.find((c) => c.prefix === category);
  const heading = current
    ? pick(current.title)
    : category
      ? t("nav.categories")
      : filters.isNew
      ? t("shop.newIn")
      : t("shop.allProducts");
  usePageTitle(filters.q ? t("shop.searchResultsFor", { query: filters.q }) : heading);

  const activeCount = countActiveFilters(filters);
  const pending = loading === "pending";
  const showSkeleton = pending && records.length === 0;

  // Announce result counts after each completed query (not on every render).
  const status = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (loading === "succeeded" && status.current) {
      status.current.textContent = t("shop.resultsUpdated", { count: records.length });
    }
  }, [loading, records.length, t]);

  const clearFilters = () => {
    const next = withParams(new URLSearchParams(), { sort: filters.sort });
    navigate({ pathname: "/shop", search: next.toString() ? `?${next}` : "" });
  };

  return (
    <div className="container-page py-10 md:py-14">
      <nav aria-label={t("nav.breadcrumb")} className="mb-6 text-sm text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-2">
          <li><Link to="/" className="hover:text-foreground">{t("nav.home")}</Link></li>
          <li aria-hidden="true">/</li>
          <li>
            {category ? (
              <Link to="/shop" className="hover:text-foreground">{t("nav.shop")}</Link>
            ) : (
              <span aria-current="page">{t("nav.shop")}</span>
            )}
          </li>
          {category && (
            <>
              <li aria-hidden="true">/</li>
              <li aria-current="page">{current ? pick(current.title) : category}</li>
            </>
          )}
        </ol>
      </nav>

      <header className="mb-8 grid gap-2 md:mb-12">
        <h1 className="text-headline font-normal">{heading}</h1>
        {current && <p className="text-muted-foreground">{pick(current.tagline)}</p>}
        {filters.q && (
          <p className="flex flex-wrap items-center gap-2 text-muted-foreground">
            {t("shop.searchResultsFor", { query: filters.q })}
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`${t("common.clear")}: ${filters.q}`}
              onClick={() => setParams(withParams(params, { q: undefined }))}
            >
              <X aria-hidden="true" />
            </Button>
          </p>
        )}
      </header>

      <div className="grid gap-10 lg:grid-cols-[14rem_1fr] lg:gap-12">
        <aside aria-label={t("shop.filters")} className="hidden lg:block">
          <div className="sticky top-24">
            <FilterPanel filters={filters} categories={categories.records} />
            {activeCount > 0 && (
              <Button variant="link" size="sm" className="mt-6" onClick={clearFilters}>
                {t("shop.clearFilters")}
              </Button>
            )}
          </div>
        </aside>

        <section aria-labelledby="results-heading" className="min-w-0">
          <h2 id="results-heading" className="sr-only">{heading}</h2>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b pb-4">
            <div className="flex items-center gap-3">
              <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm" className="lg:hidden">
                    <SlidersHorizontal aria-hidden="true" />
                    {t("shop.showFilters")}
                    {activeCount > 0 && (
                      <span className="grid size-5 place-items-center rounded-full bg-primary text-[0.6875rem] text-primary-foreground">
                        {activeCount}
                      </span>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent side="start" className="overflow-y-auto">
                  <SheetTitle className="font-display text-title">{t("shop.filters")}</SheetTitle>
                  <SheetDescription className="sr-only">{t("shop.filters")}</SheetDescription>
                  <FilterPanel
                    filters={filters}
                    categories={categories.records}
                    headingLevel={3}
                    onNavigate={() => setFiltersOpen(false)}
                  />
                  {activeCount > 0 && (
                    <Button variant="link" size="sm" className="justify-start" onClick={() => { clearFilters(); setFiltersOpen(false); }}>
                      {t("shop.clearFilters")}
                    </Button>
                  )}
                </SheetContent>
              </Sheet>
              <p className="text-sm text-muted-foreground tabular" data-testid="result-count">
                {loading === "succeeded" ? t("shop.resultCount", { count: records.length }) : " "}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="sort" className="text-sm font-semibold whitespace-nowrap">
                {t("shop.sort")}
              </label>
              <NativeSelect
                id="sort"
                value={filters.sort}
                onChange={(event) =>
                  setParams(withParams(params, { sort: event.target.value }), { replace: true, preventScrollReset: true })
                }
                className="h-9 w-auto min-w-44 rounded-full text-sm"
              >
                {SORTS.map((sort) => (
                  <option key={sort} value={sort}>
                    {t(sortKey[sort])}
                  </option>
                ))}
              </NativeSelect>
            </div>
          </div>

          <p ref={status} className="sr-only" aria-live="polite" aria-atomic="true" />

          {error ? (
            <ErrorState error={error} onRetry={NOT_RETRYABLE.has(error.code) ? undefined : retry} />
          ) : showSkeleton ? (
            <ProductGridSkeleton />
          ) : loading === "succeeded" && records.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title={t("shop.noResultsTitle")}
              body={t("shop.noResultsBody")}
              action={
                activeCount > 0 ? (
                  <Button variant="outline" onClick={clearFilters}>
                    {t("shop.clearFilters")}
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div aria-busy={pending || undefined} className={cn("transition-opacity", pending && "opacity-60")}>
              <ProductGrid products={records} priorityCount={4} className="lg:grid-cols-3 xl:grid-cols-4" />
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Shop;
