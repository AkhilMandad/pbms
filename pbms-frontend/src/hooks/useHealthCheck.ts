import { useCallback, useEffect, useRef, useState } from "react";

import { fetchClient } from "../api/fetchClient";
import { HEALTH_POLL_INTERVAL_MS } from "../config/env";

export type HealthResponse = { status: string; service: string };

export function useHealthCheck() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const pollIntervalRef = useRef<number | null>(null);
  const isMountedRef = useRef(true);

  const checkHealth = useCallback(() => {
    setIsChecking(true);
    return fetchClient
      .get<HealthResponse>("/api/health")
      .then((data) => {
        if (isMountedRef.current) {
          setHealth(data);
          setError(null);
        }
      })
      .catch(() => {
        if (isMountedRef.current) setError("Backend unreachable");
      })
      .finally(() => {
        if (isMountedRef.current) setIsChecking(false);
      });
  }, []);

  useEffect(() => {
    // Mount phase: run an immediate check, then start polling.
    isMountedRef.current = true;
    checkHealth();
    pollIntervalRef.current = window.setInterval(checkHealth, HEALTH_POLL_INTERVAL_MS);

    // Unmount phase: stop polling and stop touching state.
    return () => {
      isMountedRef.current = false;
      if (pollIntervalRef.current !== null) {
        window.clearInterval(pollIntervalRef.current);
      }
    };
  }, [checkHealth]);

  return { health, error, isChecking, refresh: checkHealth };
}
