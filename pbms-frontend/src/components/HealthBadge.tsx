import { Chip } from "@mui/material";
import { memo } from "react";

import type { HealthResponse } from "../hooks/useHealthCheck";

type HealthBadgeProps = {
  health: HealthResponse | null;
  error: string | null;
};

// useHealthCheck polls every HEALTH_POLL_INTERVAL_MS, but each tick only
// changes `isChecking` around the request — health/error themselves usually
// stay the same object. React.memo skips re-rendering this badge on ticks
// where health and error are unchanged.
function HealthBadge({ health, error }: HealthBadgeProps) {
  if (error) return <Chip color="error" label={error} />;
  if (health) {
    return <Chip color="success" label={`Backend: ${health.status} (${health.service})`} />;
  }
  return <Chip label="Checking backend..." />;
}

export default memo(HealthBadge);
