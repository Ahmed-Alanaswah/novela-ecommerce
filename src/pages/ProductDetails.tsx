import { useCallback, useId, useState } from "react";
import { Link, useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { PackageX } from "lucide-react";
import { catalogApi } from "@api/index";
import useApiQuery from "@hooks/useApiQuery";
import useLocale from "@hooks/useLocale";
import usePageTitle from "@hooks/usePageTitle";
import { useAppSelector } from "@store/hooks";
import useCategories from "@hooks/useCategories";
import { Badge } from "@components/ui/badge";
import { Button } from "@components/ui/button";
import { NativeSelect } from "@components/ui/input";
import { Skeleton } from "@components/ui/skeleton";
import ProductImage from "@components/ecommerce/ProductImage";
import Price from "@components/ecommerce/Price";
import AvailabilityBadge from "@components/ecommerce/AvailabilityBadge";
import AddToCartButton from "@components/ecommerce/AddToCartButton";
import LikeButton from "@components/ecommerce/LikeButton";
import ProductGrid from "@components/ecommerce/ProductGrid";
import SectionHeading from "@components/ecommerce/SectionHeading";
import { EmptyState, ErrorState, ProductGridSkeleton } from "@components/feedback";
import { purchasableLimit, type TProduct } from "@types";

const Related = ({ id }: { id: number }) => {
  const { t } = useTranslation();
  const fetcher = useCallback((signal: AbortSignal) => catalogApi.getRelatedProducts(id, { signal }), [id]);
  const { data, loading } = useApiQuery(`related:${id}`, fetcher);
  if (!loading && (!data || data.length === 0)) return null;
  return (
    <section aria-labelledby="related-title" className="border-t pt-14 md:pt-20">
      <SectionHeading id="related-title" title={t("product.related")} />
      {loading || !data ? <ProductGridSkeleton count={4} /> : <ProductGrid products={data} />}
    </section>
  );
};

const Purchase = ({ product, title }: { product: TProduct; title: string }) => {
  const { t } = useTranslation();
  const id = useId();
  const inCart = useAppSelector((state) => state.cart.items[product.id] ?? 0);
  const limit = purchasableLimit(product);
  const remaining = Math.max(0, limit - inCart);
  const [quantity, setQuantity] = useState(1);
  const selected = Math.min(quantity, Math.max(remaining, 1));

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end gap-3">
        {remaining > 1 && (
          <div className="grid gap-1.5">
            <label htmlFor={`${id}-qty`} className="text-sm font-semibold">
              {t("product.quantity")}
            </label>
            <NativeSelect
              id={`${id}-qty`}
              value={selected}
              onChange={(event) => setQuantity(Number(event.target.value))}
              className="h-12 w-24 rounded-full"
            >
              {Array.from({ length: remaining }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </NativeSelect>
          </div>
        )}
        <AddToCartButton
          product={product}
          title={title}
          quantity={selected}
          size="lg"
          className="flex-1 sm:flex-none sm:min-w-56"
          onAdded={() => setQuantity(1)}
        />
        <LikeButton id={product.id} title={title} size="md" className="border shadow-none" />
      </div>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {limit > 0 && t("product.maxPerOrder", { count: limit })}
        {inCart > 0 && (
          <>
            {" · "}
            <Link to="/cart" className="font-semibold text-foreground underline underline-offset-4">
              {t("product.inCart", { count: inCart })}
            </Link>
          </>
        )}
      </p>
    </div>
  );
};

const ProductDetails = () => {
  const { t } = useTranslation();
  const { pick } = useLocale();
  const params = useParams();
  const id = Number(params.id);
  const fetcher = useCallback((signal: AbortSignal) => catalogApi.getProduct(id, { signal }), [id]);
  const { data: product, loading, error, retry } = useApiQuery(`product:${id}`, fetcher);
  const categories = useCategories().records;
  const title = product ? pick(product.title) : null;
  usePageTitle(title ?? (error?.code === "PRODUCT_NOT_FOUND" ? t("product.notFoundTitle") : null));

  if (error?.code === "PRODUCT_NOT_FOUND" || error?.code === "NOT_FOUND") {
    return (
      <div className="container-page py-16">
        <h1 className="sr-only">{t("product.notFoundTitle")}</h1>
        <EmptyState
          icon={PackageX}
          title={t("product.notFoundTitle")}
          body={t("product.notFoundBody")}
          action={
            <Button asChild variant="outline">
              <Link to="/shop">{t("cart.continueShopping")}</Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-page py-16">
        <ErrorState error={error} onRetry={retry} />
      </div>
    );
  }

  if (loading || !product || !title) {
    return (
      <div className="container-page grid gap-10 py-10 md:grid-cols-2 md:py-14" role="status" aria-label={t("a11y.loadingContent")}>
        <Skeleton className="aspect-[4/5] rounded-xl" />
        <div className="grid content-start gap-4">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  const category = categories.find((c) => c.prefix === product.categoryPrefix);
  const categoryTitle = category ? pick(category.title) : product.categoryPrefix;

  return (
    <div className="container-page grid gap-16 py-10 md:py-14">
      <nav aria-label={t("nav.breadcrumb")} className="text-sm text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-2">
          <li><Link to="/shop" className="hover:text-foreground">{t("nav.shop")}</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link to={`/shop/${product.categoryPrefix}`} className="hover:text-foreground">{categoryTitle}</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-foreground">{title}</li>
        </ol>
      </nav>

      <article aria-labelledby="product-title" className="grid gap-10 md:grid-cols-2 lg:gap-16">
        <figure className="grid gap-2 md:sticky md:top-24 md:self-start">
          <ProductImage src={product.img} alt={title} priority className="aspect-[4/5] rounded-xl" />
          <figcaption className="text-xs text-muted-foreground">{t("product.illustrationNote")}</figcaption>
        </figure>
        <div className="grid content-start gap-6 md:pt-6">
          <div className="flex flex-wrap items-center gap-2">
            <Link to={`/shop/${product.categoryPrefix}`} className="text-eyebrow text-primary hover:underline">
              {categoryTitle}
            </Link>
            {product.isNew && <Badge variant="primary">{t("common.new")}</Badge>}
          </div>
          <h1 id="product-title" className="text-headline font-normal">{title}</h1>
          <Price amount={product.price} className="text-2xl font-medium" />
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">{t("product.availability")}:</span>
            <AvailabilityBadge availability={product.availability} always />
          </div>
          <Purchase product={product} title={title} />
          <section aria-labelledby="description-title" className="grid gap-3 border-t pt-6">
            <h2 id="description-title" className="font-sans text-base font-semibold">{t("product.description")}</h2>
            <p className="max-w-prose leading-relaxed text-muted-foreground">{pick(product.description)}</p>
            <p className="text-xs text-muted-foreground tabular">{t("product.sku", { id: product.id })}</p>
          </section>
        </div>
      </article>

      <Related id={product.id} />
    </div>
  );
};

export default ProductDetails;
