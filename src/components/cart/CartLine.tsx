import { memo, useId } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { Trash2 } from "lucide-react";
import useLocale from "@hooks/useLocale";
import { NativeSelect } from "@components/ui/input";
import { Button } from "@components/ui/button";
import ProductImage from "@components/ecommerce/ProductImage";
import AvailabilityBadge from "@components/ecommerce/AvailabilityBadge";
import Price from "@components/ecommerce/Price";
import { purchasableLimit, type TCartLine } from "@types";
import { fromCents, lineTotalCents } from "@utils/money";

type Props = {
  line: TCartLine;
  onQuantity: (id: number, quantity: number, max: number) => void;
  onRemove: (line: TCartLine) => void;
};

const CartLine = memo(({ line, onQuantity, onRemove }: Props) => {
  const { t } = useTranslation();
  const { pick } = useLocale();
  const id = useId();
  const title = pick(line.title);
  const limit = purchasableLimit(line);

  return (
    <li className="grid grid-cols-[5.5rem_1fr] gap-4 py-6 sm:grid-cols-[7rem_1fr] sm:gap-6">
      <Link to={`/products/${line.id}`} tabIndex={-1} aria-hidden="true" className="overflow-hidden rounded-md">
        <ProductImage src={line.img} alt="" className="aspect-[4/5]" />
      </Link>
      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:gap-6">
        <div className="grid content-start gap-1">
          <h3 className="font-sans text-base font-semibold">
            <Link to={`/products/${line.id}`} className="hover:underline hover:underline-offset-4">
              {title}
            </Link>
          </h3>
          <p className="text-sm text-muted-foreground">
            <span className="sr-only">{t("cart.unitPrice")}: </span>
            <Price amount={line.price} />
          </p>
          <div>
            <AvailabilityBadge availability={line.availability} />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 sm:grid sm:content-start sm:justify-items-end">
          <div className="flex items-center gap-2">
            <label htmlFor={`${id}-qty`} className="text-sm text-muted-foreground">
              {t("product.quantity")}
              <span className="sr-only"> — {title}</span>
            </label>
            <NativeSelect
              id={`${id}-qty`}
              value={line.quantity}
              onChange={(event) => onQuantity(line.id, Number(event.target.value), limit)}
              className="h-9 w-20 rounded-full text-sm"
            >
              {Array.from({ length: limit }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </NativeSelect>
          </div>
          <p className="font-semibold tabular sm:text-end">
            <span className="sr-only">{t("cart.lineTotal")}: </span>
            <Price amount={fromCents(lineTotalCents(line.price, line.quantity))} />
          </p>
          <Button
            variant="ghost"
            size="sm"
            className="ms-auto px-2 text-muted-foreground sm:ms-0"
            aria-label={t("cart.removeNamed", { title })}
            onClick={() => onRemove(line)}
          >
            <Trash2 aria-hidden="true" />
            <span aria-hidden="true">{t("common.remove")}</span>
          </Button>
        </div>
      </div>
    </li>
  );
});
CartLine.displayName = "CartLine";

export default CartLine;
