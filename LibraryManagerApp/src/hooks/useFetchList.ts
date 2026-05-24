import {
  useCallback,
  useEffect,
  useRef,
  useState,
  Dispatch,
  SetStateAction,
  DependencyList,
} from 'react';
import type { ApiError } from '../types';

interface UseFetchListResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  setData: Dispatch<SetStateAction<T | null>>;
}

/**
 * Reusable, generic fetch hook with loading/error/data, request cancellation
 * (AbortController), and a refetch() for retry / pull-to-refresh.
 */
export function useFetchList<T>(
  fetcher: (signal: AbortSignal) => Promise<T>,
  deps: DependencyList = []
): UseFetchListResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const run = useCallback(async () => {
    if (controllerRef.current) controllerRef.current.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setLoading(true);
    setError(null);
    try {
      const result = await fetcher(controller.signal);
      setData(result);
    } catch (e) {
      const apiError = e as ApiError;
      if (apiError && apiError.type === 'cancel') return;
      setError(apiError && apiError.message ? apiError.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    run();
    return () => {
      if (controllerRef.current) controllerRef.current.abort();
    };
  }, [run]);

  return { data, loading, error, refetch: run, setData };
}
