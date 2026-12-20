import { useState } from "react";
import { Link, useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import { Lock } from "lucide-react";
import { Button } from "@components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@components/ui/dialog";
import { FormError } from "@components/feedback";
import useLocale from "@hooks/useLocale";
import Price from "@components/ecommerce/Price";
import { isolateLtr } from "@utils/money";
import { useAppDispatch, useAppSelector } from "@store/hooks";
import { clearCart } from "@store/cart/cartSlice";
import { actPlaceOrder } from "@store/orders/ordersSlice";

type Props = { subtotal: number; itemCount: number; isAuthenticated: boolean };

/** The subtotal is a display estimate; the mock API prices the order itself. */
const OrderSummary = ({ subtotal, itemCount, isAuthenticated }: Props) => {
  const { t } = useTranslation();
  const { price } = useLocale();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((state) => state.orders.placement);
  const [open, setOpen] = useState(false);
  const placing = loading === "pending";

  const placeOrder = async () => {
    const result = await dispatch(actPlaceOrder());
    if (actPlaceOrder.fulfilled.match(result)) {
      dispatch(clearCart());
      setOpen(false);
    }
  };

  return (
    <section aria-labelledby="summary-title" className="grid gap-5 rounded-xl bg-surface p-6 lg:sticky lg:top-24 lg:p-8">
      <h2 id="summary-title" className="font-display text-title font-medium">
        {t("cart.summary")}
      </h2>
      <dl className="grid gap-3 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">{t("cart.items", { count: itemCount })}</dt>
          <dd />
        </div>
        <div className="flex items-baseline justify-between gap-4 border-t pt-4">
          <dt className="font-semibold">{t("cart.subtotal")}</dt>
          <dd className="text-xl font-semibold" data-testid="cart-subtotal">
            <Price amount={subtotal} />
          </dd>
        </div>
      </dl>
      <p className="text-xs text-muted-foreground">{t("cart.estimateNote")}</p>
      {isAuthenticated ? (
        <Dialog open={open} onOpenChange={(next) => !placing && setOpen(next)}>
          <Button size="lg" className="w-full" onClick={() => setOpen(true)}>
            <Lock aria-hidden="true" />
            {t("cart.placeOrder")}
          </Button>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t("cart.confirmTitle")}</DialogTitle>
              <DialogDescription>{t("cart.confirmBody", { total: isolateLtr(price(subtotal)) })}</DialogDescription>
            </DialogHeader>
            {!placing && <FormError error={error} />}
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline" disabled={placing}>
                  {t("common.cancel")}
                </Button>
              </DialogClose>
              <Button onClick={placeOrder} disabled={placing} aria-busy={placing || undefined}>
                {placing ? t("cart.placingOrder") : t("cart.confirm")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ) : (
        <Button asChild size="lg" variant="outline" className="w-full">
          <Link to="/login" state={{ from: `${location.pathname}${location.search}` }}>
            {t("cart.loginToOrder")}
          </Link>
        </Button>
      )}
    </section>
  );
};

export default OrderSummary;
