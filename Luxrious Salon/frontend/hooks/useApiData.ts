"use client";

import { useCallback, useEffect, useState, type DependencyList } from "react";
import { ApiError } from "@/services/api";

interface ApiDataState<T> {
  data: T | undefined;
  error: ApiError | undefined;
  loading: boolean;
}

/**
 * Loads data from the API and tracks loading / error states.
 * Re-runs when `deps` change; `reload()` fetches again (e.g. after an edit).
 * While reloading, the previous data stays on screen so the page doesn't flicker.
 */
export function useApiData<T>(loader: () => Promise<T>, deps: DependencyList) {
  const [state, setState] = useState<ApiDataState<T>>({ data: undefined, error: undefined, loading: true });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState((current) => ({ ...current, loading: true, error: undefined }));
    loader()
      .then((data) => {
        if (!cancelled) setState({ data, error: undefined, loading: false });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const apiError = error instanceof ApiError ? error : new ApiError(0, "Something went wrong. Please try again.");
        setState((current) => ({ data: current.data, error: apiError, loading: false }));
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const setData = useCallback((update: (current: T | undefined) => T | undefined) => {
    setState((current) => ({ ...current, data: update(current.data) }));
  }, []);

  return { ...state, reload, setData };
}
