// Single place that reads import.meta.env, so every VITE_* variable has one
// typed accessor and one fallback instead of being duplicated at each call site.

export const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

const parsedPollInterval = Number(import.meta.env.VITE_HEALTH_POLL_INTERVAL_MS);
export const HEALTH_POLL_INTERVAL_MS =
  Number.isFinite(parsedPollInterval) && parsedPollInterval > 0 ? parsedPollInterval : 10_000;
