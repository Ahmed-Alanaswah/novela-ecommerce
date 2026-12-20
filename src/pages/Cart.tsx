import { useCallback } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { CircleCheck, ShoppingBag } from "lucide-react";
import { Button } from "@components/ui/button";
import { Skeleton } from "@components/ui/skeleton";
import { EmptyState, ErrorState } from "@components/feedback";
import CartLine from "@components/cart/CartLine";
import OrderSummary from "@components/cart/OrderSummary";
import SectionHeading from "@components/ecommerce/SectionHeading";
import useCart from "@hooks/useCart";
import useLocale from "@hooks/useLocale";
import { isolateLtr } from "@utils/money";
import usePageTitle from "@hooks/usePageTitle";
import { useAppDispatch } from "@store/hooks";
import { addToCart } from "@store/cart/cartSlice";
import { purchasableLimit, type TCartLine } from "@types";

const Cart = () => {
  const { t } = useTranslation();
  const { pick, price } = useLocale();
  const dispatch = useAppDispatch();
  usePageTitle(t("cart.title"));
  const { lines, subtotal, itemCount, changeQuantity, removeItem, reload, isAuthenticated, placement, loading, error } =
    useCart();

  const remove = useCallback(
    (line: TCartLine) => {
      removeItem(line.id);
      const title = pick(line.title);
      toast(t("cart.removed", { title }), {
        action: {
          label: t("common.undo"),
          onClick: () => {
            for (let i = 0; i < line.quantity; i++) {
              dispatch(addToCart({ id: line.id, maxQuantity: purchasableLimit(line) }));
            }
            reload();
          },
        },
      });
    },
    [removeItem, pick, t, dispatch, reload]
  );

  const order = placement.lastOrder;
  if (order && itemCount === 0) {
    return (
      <div className="container-page max-w-2xl py-16 md:py-24">
        <section role="status" className="grid justify-items-center gap-5 text-center">
          <CircleCheck aria-hidden="true" className="size-12 text-primary" strokeWidth={1.25} />
          <h1 className="text-headline font-normal">{t("cart.orderPlacedTitle")}</h1>
          <p className="text-muted-foreground">
            {t("cart.orderPlacedBody", { id: order.id, total: isolateLtr(price(order.subtotal)) })}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button asChild>
              <Link to={`/account/orders/${order.id}`}>{t("cart.viewOrder")}</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/shop">{t("cart.continueShopping")}</Link>
            </Button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="container-page py-10 md:py-14">
      <SectionHeading as="h1" title={t("cart.title")} />
      {itemCount === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title={t("cart.emptyTitle")}
          body={t("cart.emptyBody")}
          action={
            <Button asChild>
              <Link to="/shop">{t("cart.continueShopping")}</Link>
            </Button>
          }
        />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : lines.length === 0 && loading !== "succeeded" ? (
        <div role="status" aria-label={t("a11y.loadingContent")} className="grid gap-6 lg:grid-cols-[1fr_22rem]">
          <div className="grid gap-6">
            {Array.from({ length: Math.min(itemCount, 3) }, (_, i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))}
          </div>
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      ) : (
        <div className="grid items-start gap-10 lg:grid-cols-[1fr_22rem] lg:gap-14">
          <section aria-labelledby="cart-items-title">
            <h2 id="cart-items-title" className="sr-only">
              {t("cart.items", { count: itemCount })}
            </h2>
            <ul className="divide-y border-y">
              {lines.map((line) => (
                <CartLine key={line.id} line={line} onQuantity={changeQuantity} onRemove={remove} />
              ))}
            </ul>
            <Link to="/shop" className="mt-6 inline-block text-sm font-semibold underline underline-offset-4">
              {t("cart.continueShopping")}
            </Link>
          </section>
          <OrderSummary subtotal={subtotal} itemCount={itemCount} isAuthenticated={isAuthenticated} />
        </div>
      )}
    </div>
  );
};

export default Cart;
