import { useId } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import { Search } from "lucide-react";
import { cn } from "@lib/utils";

type Props = { className?: string; onSubmitted?: () => void; autoFocus?: boolean };

/** Catalog search. Submitting opens the shop with `?q=` (keeping the current category). */
const SearchForm = ({ className, onSubmitted, autoFocus }: Props) => {
  const { t } = useTranslation();
  const id = useId();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const onShop = pathname.startsWith("/shop");
  const current = onShop ? (params.get("q") ?? "") : "";

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const q = String(new FormData(event.currentTarget).get("q") ?? "").trim();
    const next = new URLSearchParams(onShop ? params : undefined);
    if (q) next.set("q", q);
    else next.delete("q");
    const search = next.toString();
    navigate({ pathname: onShop ? pathname : "/shop", search: search ? `?${search}` : "" });
    onSubmitted?.();
  };

  return (
    <form role="search" onSubmit={submit} className={cn("relative", className)}>
      <label htmlFor={id} className="sr-only">
        {t("common.searchLabel")}
      </label>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <input
        // Re-mount when the URL query changes so the field reflects it.
        key={current}
        id={id}
        name="q"
        type="search"
        defaultValue={current}
        maxLength={80}
        autoFocus={autoFocus}
        enterKeyHint="search"
        placeholder={t("common.searchPlaceholder")}
        className="h-10 w-full rounded-full border border-transparent bg-surface-muted ps-9 pe-4 text-sm text-foreground transition-colors placeholder:text-muted-foreground hover:border-border focus-visible:border-ring focus-visible:bg-surface"
      />
    </form>
  );
};

export default SearchForm;
