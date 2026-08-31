import { Stack } from "@mui/material";

import HealthBadge from "./HealthBadge";
import RefreshButton from "./RefreshButton";
import type { HealthResponse } from "../hooks/useHealthCheck";

type SystemStatusPanelProps = {
  health: HealthResponse | null;
  error: string | null;
  isChecking: boolean;
  onRefresh: () => void;
};

// SystemStatusPanel doesn't read health/error/isChecking itself — it only
// forwards them from DashboardHome to its two children. That forwarding is
// prop drilling: harmless at one layer, but it's the same pattern AuthContext
// was introduced to avoid for `user`/`logout`, which are needed much deeper
// in the route tree than this panel is.
export default function SystemStatusPanel({
  health,
  error,
  isChecking,
  onRefresh,
}: SystemStatusPanelProps) {
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
      <HealthBadge health={health} error={error} />
      <RefreshButton isChecking={isChecking} onRefresh={onRefresh} />
    </Stack>
  );
}
