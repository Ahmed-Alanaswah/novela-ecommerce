import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { ShoppingBag } from "lucide-react";
import { Button, type ButtonProps } from "@components/ui/button";
import { useAppDispatch, useAppSelector } from "@store/hooks";
import { addToCart } from "@store/cart/cartSlice";
import { purchasableLimit, type TProduct } from "@types";

type Props = {
  product: Pick<TProduct, "id" | "maxQuantity" | "availability">;
  title: string;
  /** Units to add at once (product page quantity picker). */
  quantity?: number;
  onAdded?: () => void;
} & Pick<ButtonProps, "size" | "className" | "variant">;

/** Respects the per-product limit: disabled with "Limit reached" once it is hit. */
const AddToCartButton = ({ product, title, quantity = 1, onAdded, size = "sm", className, variant }: Props) => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const inCart = useAppSelector((state) => state.cart.items[product.id] ?? 0);
  const limit = purchasableLimit(product);
  const unavailable = limit === 0;
  const reached = !unavailable && inCart >= limit;

  const add = () => {
    const units = Math.max(1, Math.min(quantity, limit - inCart));
    for (let i = 0; i < units; i++) dispatch(addToCart({ id: product.id, maxQuantity: limit }));
    toast.success(t("product.addedNamed", { title }));
    onAdded?.();
  };

  return (
    <Button
      size={size}
      variant={variant}
      className={className}
      disabled={unavailable || reached}
      onClick={add}
    >
      {!unavailable && !reached && <ShoppingBag aria-hidden="true" />}
      {unavailable ? t("product.unavailable") : reached ? t("product.limitReached") : t("product.addToCart")}
    </Button>
  );
};

export default AddToCartButton;
