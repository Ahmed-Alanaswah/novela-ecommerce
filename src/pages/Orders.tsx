import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { ChevronRight, Package } from "lucide-react";
import { Button } from "@components/ui/button";
import { Skeleton } from "@components/ui/skeleton";
import { EmptyState, ErrorState } from "@components/feedback";
import useOrders from "@hooks/useOrders";
import useLocale from "@hooks/useLocale";
import Price from "@components/ecommerce/Price";
import usePageTitle from "@hooks/usePageTitle";

const Orders = () => {
  const { t } = useTranslation();
  const { date } = useLocale();
  usePageTitle(t("account.ordersTitle"));
  const { orders, loading, error, reload } = useOrders();

  return (
    <section aria-labelledby="orders-title" className="grid gap-8">
      <h1 id="orders-title" className="text-headline font-normal">{t("account.ordersTitle")}</h1>
      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : loading !== "succeeded" ? (
        <div role="status" aria-label={t("a11y.loadingContent")} className="grid gap-3">
          {Array.from({ length: 2 }, (_, i) => <Skeleton key={i} className="h-24 w-full rounded-lg" />)}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title={t("account.noOrdersTitle")}
          body={t("account.noOrdersBody")}
          action={<Button asChild><Link to="/shop">{t("cart.continueShopping")}</Link></Button>}
        />
      ) : (
        <ul className="grid gap-3">
          {orders.map((order) => {
            const count = order.items.reduce((n, item) => n + item.quantity, 0);
            return (
              <li key={order.id}>
                <Link
                  to={`/account/orders/${order.id}`}
                  className="group flex items-center gap-4 rounded-lg border bg-surface px-5 py-4 transition-colors hover:border-foreground/40"
                >
                  <div className="flex -space-x-3 rtl:space-x-reverse">
                    {order.items.slice(0, 3).map((item) => (
                      <img key={item.productId} src={item.img} alt="" width={48} height={60} loading="lazy" className="h-15 w-12 rounded-md border-2 border-surface object-cover" />
                    ))}
                  </div>
                  <div className="grid flex-1 gap-0.5">
                    <span className="font-semibold tabular">{t("account.order", { id: order.id })}</span>
                    <span className="text-sm text-muted-foreground">
                      {t("account.placedOn", { date: date(order.createdAt) })} · {t("account.itemsCount", { count })}
                    </span>
                  </div>
                  <Price amount={order.subtotal} className="font-semibold" />
                  <ChevronRight aria-hidden="true" className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};

export default Orders;
