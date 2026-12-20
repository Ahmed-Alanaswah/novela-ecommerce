import { useCallback, useEffect, useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "@store/hooks";
import { actGetProducts, cleanUpProductRecords } from "@store/products/productsSlice";
import type { TProductQuery } from "@types";

/** Loads the shop listing for a query; a new query (or a retry) aborts the previous request. */
const useProducts = (query: TProductQuery) => {
  const dispatch = useAppDispatch();
  const { loading, error, records } = useAppSelector((state) => state.products);
  // A stable key so an equal query object does not trigger a new request.
  const key = JSON.stringify(query);
  const stableQuery = useMemo(() => JSON.parse(key) as TProductQuery, [key]);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const promise = dispatch(actGetProducts(stableQuery));
    return () => promise.abort();
  }, [dispatch, stableQuery, attempt]);

  useEffect(() => () => void dispatch(cleanUpProductRecords()), [dispatch]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return { loading, error, records, retry };
};

export default useProducts;
