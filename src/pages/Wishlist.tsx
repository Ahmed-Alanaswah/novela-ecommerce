import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { Heart } from "lucide-react";
import { Button } from "@components/ui/button";
import ProductGrid from "@components/ecommerce/ProductGrid";
import { EmptyState, ErrorState, ProductGridSkeleton } from "@components/feedback";
import useWishlist from "@hooks/useWishlist";
import usePageTitle from "@hooks/usePageTitle";

const Wishlist = () => {
  const { t } = useTranslation();
  usePageTitle(t("account.wishlistTitle"));
  const { records, loading, error } = useWishlist();
  return (
    <section aria-labelledby="wishlist-title" className="grid gap-8">
      <h1 id="wishlist-title" className="text-headline font-normal">{t("account.wishlistTitle")}</h1>
      {error ? (
        <ErrorState error={error} />
      ) : loading !== "succeeded" ? (
        <ProductGridSkeleton count={3} />
      ) : records.length === 0 ? (
        <EmptyState
          icon={Heart}
          title={t("account.wishlistEmptyTitle")}
          body={t("account.wishlistEmptyBody")}
          action={<Button asChild><Link to="/shop">{t("cart.continueShopping")}</Link></Button>}
        />
      ) : (
        <ProductGrid products={records} className="lg:grid-cols-3" />
      )}
    </section>
  );
};

export default Wishlist;
