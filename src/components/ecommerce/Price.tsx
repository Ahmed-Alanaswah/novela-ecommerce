import useLocale from "@hooks/useLocale";
import { cn } from "@lib/utils";

/**
 * A price in the current language, isolated as left-to-right text so the currency
 * symbol and digits keep their order inside right-to-left (Arabic) layouts.
 */
const Price = ({ amount, className }: { amount: number; className?: string }) => {
  const { price } = useLocale();
  return (
    <bdi dir="ltr" data-price="" className={cn("tabular whitespace-nowrap", className)}>
      {price(amount)}
    </bdi>
  );
};

export default Price;
