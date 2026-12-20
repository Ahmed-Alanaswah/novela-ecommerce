import { useCallback } from "react";
import { Link, useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { ordersApi } from "@api/index";
import useApiQuery from "@hooks/useApiQuery";
import useLocale from "@hooks/useLocale";
import Price from "@components/ecommerce/Price";
import usePageTitle from "@hooks/usePageTitle";
import { Skeleton } from "@components/ui/skeleton";
import { EmptyState, ErrorState } from "@components/feedback";

const OrderDetails = () => {
  const { t } = useTranslation();
  const { pick, date } = useLocale();
  const id = Number(useParams().id);
  const fetcher = useCallback((signal: AbortSignal) => ordersApi.getById(id, { signal }), [id]);
  const { data: order, loading, error, retry } = useApiQuery(`order:${id}`, fetcher);
  usePageTitle(t("account.order", { id }));

  const back = (
    <Link to="/account/orders" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground">
      <ArrowLeft aria-hidden="true" className="size-4 rtl:-scale-x-100" />
      {t("account.backToOrders")}
    </Link>
  );

  if (error) {
    const missing = error.code === "ORDER_NOT_FOUND" || error.code === "FORBIDDEN";
    return (
      <section className="grid gap-6">
        {back}
        <h1 className="sr-only">{t("account.order", { id })}</h1>
        {missing ? (
          <EmptyState
            icon={ShieldAlert}
            title={t(error.code === "FORBIDDEN" ? "account.orderForbidden" : "errors.ORDER_NOT_FOUND")}
          />
        ) : (
          <ErrorState error={error} onRetry={retry} />
        )}
      </section>
    );
  }

  if (loading || !order) {
    return (
      <div role="status" aria-label={t("a11y.loadingContent")} className="grid gap-4">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-40 w-full rounded-lg" />
      </div>
    );
  }

  return (
    <section aria-labelledby="order-title" className="grid gap-8">
      {back}
      <header className="grid gap-1">
        <h1 id="order-title" className="text-headline font-normal tabular">{t("account.order", { id: order.id })}</h1>
        <p className="text-muted-foreground">{t("account.placedOn", { date: date(order.createdAt) })}</p>
      </header>
      <ul className="divide-y rounded-xl border bg-surface">
        {order.items.map((item) => (
          <li key={item.productId} className="flex items-center gap-4 px-5 py-4">
            <img src={item.img} alt="" width={56} height={70} loading="lazy" className="h-[4.375rem] w-14 rounded-md object-cover" />
            <div className="grid flex-1 gap-0.5">
              <Link to={`/products/${item.productId}`} className="font-semibold hover:underline hover:underline-offset-4">
                {pick(item.title)}
              </Link>
              <span className="text-sm text-muted-foreground tabular">
                {item.quantity} × <Price amount={item.unitPrice} />
              </span>
            </div>
            <Price amount={item.lineTotal} className="font-semibold" />
          </li>
        ))}
        <li className="flex items-baseline justify-between px-5 py-4">
          <span className="font-semibold">{t("account.total")}</span>
          <Price amount={order.subtotal} className="text-xl font-semibold" />
        </li>
      </ul>
    </section>
  );
};

export default OrderDetails;
