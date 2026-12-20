import { useId, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import { Button } from "@components/ui/button";
import { Input } from "@components/ui/input";
import useLocale from "@hooks/useLocale";
import { cn } from "@lib/utils";
import type { ICategory } from "@types";
import { hasPriceConflict, MAX_PRICE, withParams, type CatalogFilters } from "@utils/catalogParams";

type Props = {
  filters: CatalogFilters;
  categories: ICategory[];
  onNavigate?: () => void;
  /** Level of the group headings: 2 beside the page's h1, 3 inside the filters sheet (whose title is an h2). */
  headingLevel?: 2 | 3;
};

/** Category, price and "new" filters. Every change is written to the URL. */
const FilterPanel = ({ filters, categories, onNavigate, headingLevel = 2 }: Props) => {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const { t } = useTranslation();
  const { pick } = useLocale();
  const [params, setParams] = useSearchParams();
  const id = useId();
  const search = params.toString() ? `?${params.toString()}` : "";
  const conflict = hasPriceConflict(filters);

  // Local drafts so typing does not trigger a request per keystroke; committed on
  // submit (Enter / "Show results") or when the field loses focus.
  const [draft, setDraft] = useState({ min: filters.min?.toString() ?? "", max: filters.max?.toString() ?? "" });
  const [synced, setSynced] = useState({ min: filters.min, max: filters.max });
  if (synced.min !== filters.min || synced.max !== filters.max) {
    // URL changed elsewhere (clear filters, back button): adopt it.
    setSynced({ min: filters.min, max: filters.max });
    setDraft({ min: filters.min?.toString() ?? "", max: filters.max?.toString() ?? "" });
  }

  const commitPrice = () => {
    const next = withParams(params, { min: draft.min.trim() || undefined, max: draft.max.trim() || undefined });
    if (next.toString() !== params.toString()) setParams(next, { replace: true, preventScrollReset: true });
  };

  const categoryLink = (prefix?: string) => ({ pathname: prefix ? `/shop/${prefix}` : "/shop", search });
  const linkClass = (active: boolean) =>
    cn(
      "flex items-center justify-between rounded-md px-3 py-2 text-sm transition-colors hover:bg-surface-muted",
      active ? "bg-surface-muted font-semibold text-foreground" : "text-muted-foreground"
    );

  return (
    <div className="grid gap-8">
      <nav aria-labelledby={`${id}-cat`}>
        <Heading id={`${id}-cat`} className="text-eyebrow mb-3 font-sans text-muted-foreground">
          {t("shop.category")}
        </Heading>
        <ul className="grid gap-0.5">
          <li>
            <Link
              to={categoryLink()}
              onClick={onNavigate}
              aria-current={!filters.category ? "page" : undefined}
              className={linkClass(!filters.category)}
            >
              {t("shop.allCategories")}
            </Link>
          </li>
          {categories.map((category) => (
            <li key={category.id}>
              <Link
                to={categoryLink(category.prefix)}
                onClick={onNavigate}
                aria-current={filters.category === category.prefix ? "page" : undefined}
                className={linkClass(filters.category === category.prefix)}
              >
                {pick(category.title)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <form
        className="grid gap-3"
        aria-labelledby={`${id}-price`}
        onSubmit={(event) => {
          event.preventDefault();
          commitPrice();
          onNavigate?.();
        }}
      >
        <Heading id={`${id}-price`} className="text-eyebrow font-sans text-muted-foreground">
          {t("shop.price")}
        </Heading>
        <div className="grid grid-cols-2 gap-3">
          {(["min", "max"] as const).map((bound) => (
            <div key={bound} className="grid gap-1">
              <label htmlFor={`${id}-${bound}`} className="text-xs font-semibold">
                {t(bound === "min" ? "shop.minPrice" : "shop.maxPrice")}
              </label>
              <Input
                id={`${id}-${bound}`}
                type="number"
                inputMode="numeric"
                min={0}
                max={MAX_PRICE}
                step={1}
                value={draft[bound]}
                aria-invalid={conflict || undefined}
                aria-describedby={conflict ? `${id}-price-error` : undefined}
                onChange={(event) => setDraft((d) => ({ ...d, [bound]: event.target.value }))}
                onBlur={commitPrice}
                className="tabular"
              />
            </div>
          ))}
        </div>
        {conflict && (
          <p id={`${id}-price-error`} role="alert" className="text-sm font-medium text-destructive">
            {t("shop.priceRangeInvalid")}
          </p>
        )}
        <Button type="submit" variant="secondary" size="sm" className="w-full lg:hidden">
          {t("shop.applyFilters")}
        </Button>
      </form>

      <div className="flex items-center gap-3">
        <input
          id={`${id}-new`}
          type="checkbox"
          checked={filters.isNew}
          onChange={(event) =>
            setParams(withParams(params, { new: event.target.checked ? 1 : undefined }), {
              replace: true,
              preventScrollReset: true,
            })
          }
          className="size-4 cursor-pointer accent-primary"
        />
        <label htmlFor={`${id}-new`} className="cursor-pointer text-sm font-semibold">
          {t("shop.newIn")}
        </label>
      </div>
    </div>
  );
};

export default FilterPanel;
