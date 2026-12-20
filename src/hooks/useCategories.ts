import { useEffect } from "react";
import { actGetCategories } from "@store/catogories/catogeriesSlice";
import { useAppDispatch, useAppSelector } from "@store/hooks";

/**
 * Categories are small and static, so they are loaded once and kept: the shop
 * filters, home page and product pages share one request. (Not aborted on
 * unmount: another mounted consumer may be waiting for the same request.)
 */
const useCategories = () => {
  const dispatch = useAppDispatch();
  const { loading, error, records } = useAppSelector((state) => state.categories);

  useEffect(() => {
    dispatch(actGetCategories());
  }, [dispatch]);

  return { loading, error, records };
};

export default useCategories;
