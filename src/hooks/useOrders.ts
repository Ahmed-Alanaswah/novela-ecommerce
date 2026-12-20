import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@store/hooks";
import { actGetOrders, cleanOrdersList } from "@store/orders/ordersSlice";

const useOrders = () => {
  const dispatch = useAppDispatch();
  const { loading, error, records } = useAppSelector((state) => state.orders.list);
  const reload = useCallback(() => dispatch(actGetOrders()), [dispatch]);

  useEffect(() => {
    const promise = dispatch(actGetOrders());
    return () => {
      promise.abort();
      dispatch(cleanOrdersList());
    };
  }, [dispatch]);

  return { loading, error, orders: records, reload };
};

export default useOrders;
