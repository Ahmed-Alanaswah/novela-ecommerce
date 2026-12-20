import { useCallback, useEffect, useState } from "react";
import { toAppError } from "@api/index";
import type { TAppError } from "@types";

type Settled<T> = { key: string; data: T | null; error: TAppError | null };

/**
 * Small read-only query hook for page-local data (product details, related
 * products, home page rails). Requests are aborted when the key changes or the
 * component unmounts, and stale responses are ignored. `fetcher` must be stable
 * (wrap it in useCallback) — `key` decides when to refetch.
 */
const useApiQuery = <T,>(key: string | null, fetcher: (signal: AbortSignal) => Promise<T>) => {
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<Settled<T> | null>(null);
  const requestKey = key === null ? null : `${key}#${attempt}`;

  useEffect(() => {
    if (requestKey === null) return;
    const controller = new AbortController();
    fetcher(controller.signal).then(
      (data) => setSettled({ key: requestKey, data, error: null }),
      (error) => {
        if (controller.signal.aborted) return;
        setSettled({ key: requestKey, data: null, error: toAppError(error) });
      }
    );
    return () => controller.abort();
  }, [requestKey, fetcher]);

  const current = settled && settled.key === requestKey ? settled : null;
  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return {
    data: current?.data ?? null,
    error: current?.error ?? null,
    loading: requestKey !== null && current === null,
    retry,
  };
};

export default useApiQuery;
