import { useEffect, useRef, useState } from "react";
import axios from "axios";

type AsyncState<T> = {
  data: T | null;
  loading: boolean;
  error: string | null;
};

// Generic loading/error wrapper for any axios call; `deps` behaves like useEffect's dependency array.
export function useAsyncData<T>(fetcher: () => Promise<T>, deps: unknown[] = []) {
  const [state, setState] = useState<AsyncState<T>>({ data: null, loading: true, error: null });
  const [reloadKey, setReloadKey] = useState(0);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    setState((prev) => ({ ...prev, loading: true, error: null }));

    fetcher()
      .then((data) => {
        if (isMountedRef.current) setState({ data, loading: false, error: null });
      })
      .catch((err) => {
        if (!isMountedRef.current) return;
        const message =
          axios.isAxiosError(err) && err.response?.status === 404
            ? "Not found."
            : "Failed to load data. Please try again.";
        setState({ data: null, loading: false, error: message });
      });

    return () => {
      isMountedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadKey]);

  return { ...state, refetch: () => setReloadKey((key) => key + 1) };
}
