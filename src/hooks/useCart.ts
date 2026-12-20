import { useCallback, useEffect } from "react";
import {
  actGetProductsByItems,
  cartItemChangeQuantity,
  cartItemRemove,
  cleanProductfullInfo,
} from "@store/cart/cartSlice";
import { selectCartLines, selectCartSubtotal, totalQuantitySelector } from "@store/cart/selectors";
import { useAppDispatch, useAppSelector } from "@store/hooks";
import { resetOrderPlacement } from "@store/orders/ordersSlice";

const useCart = () => {
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((state) => state.cart);
  const lines = useAppSelector(selectCartLines);
  const subtotal = useAppSelector(selectCartSubtotal);
  const itemCount = useAppSelector(totalQuantitySelector);
  const isAuthenticated = useAppSelector((state) => Boolean(state.auth.accessToken));
  const placement = useAppSelector((state) => state.orders.placement);

  const changeQuantity = useCallback(
    (id: number, quantity: number, maxQuantity: number) => {
      dispatch(cartItemChangeQuantity({ id, quantity, maxQuantity }));
    },
    [dispatch]
  );

  const removeItem = useCallback((id: number) => dispatch(cartItemRemove(id)), [dispatch]);

  const reload = useCallback(() => dispatch(actGetProductsByItems()), [dispatch]);

  useEffect(() => {
    const promise = dispatch(actGetProductsByItems());
    return () => {
      promise.abort();
      dispatch(cleanProductfullInfo());
      dispatch(resetOrderPlacement());
    };
  }, [dispatch]);

  return { lines, subtotal, itemCount, changeQuantity, removeItem, reload, isAuthenticated, placement, loading, error };
};

export default useCart;
