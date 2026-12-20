import { memo } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { Badge } from "@components/ui/badge";
import useLocale from "@hooks/useLocale";
import type { TProduct } from "@types";
import ProductImage from "./ProductImage";
import Price from "./Price";
import AvailabilityBadge from "./AvailabilityBadge";
import LikeButton from "./LikeButton";
import AddToCartButton from "./AddToCartButton";

type Props = { product: TProduct; priority?: boolean; showActions?: boolean };

/**
 * Each card reads only its own cart/wishlist state, so adding one product to the
 * cart re-renders that card, not the whole grid.
 */
const ProductCard = memo(({ product, priority = false, showActions = true }: Props) => {
  const { t } = useTranslation();
  const { pick } = useLocale();
  const title = pick(product.title);
  const href = `/products/${product.id}`;

  return (
    <article className="group relative grid content-start gap-3" aria-labelledby={`product-${product.id}-title`}>
      <div className="relative overflow-hidden rounded-lg">
        <Link to={href} tabIndex={-1} aria-hidden="true">
          <ProductImage
            src={product.img}
            alt=""
            priority={priority}
            className="aspect-[4/5] transition-transform duration-700 ease-(--ease-editorial) group-hover:scale-[1.03]"
          />
        </Link>
        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {product.isNew && <Badge variant="primary">{t("common.new")}</Badge>}
            {product.availability !== "in_stock" && (
              <span className="rounded-full bg-surface/90">
                <AvailabilityBadge availability={product.availability} />
              </span>
            )}
          </div>
          {showActions && <LikeButton id={product.id} title={title} className="pointer-events-auto" />}
        </div>
      </div>
      <div className="grid gap-1">
        <h3 id={`product-${product.id}-title`} className="font-sans text-[0.95rem] leading-snug font-semibold">
          <Link to={href} className="rounded-sm hover:underline hover:underline-offset-4">
            {title}
          </Link>
        </h3>
        <Price amount={product.price} className="text-sm font-medium text-muted-foreground" />
      </div>
      {showActions && (
        <AddToCartButton product={product} title={title} variant="outline" className="w-full" />
      )}
    </article>
  );
});
ProductCard.displayName = "ProductCard";

export default ProductCard;
