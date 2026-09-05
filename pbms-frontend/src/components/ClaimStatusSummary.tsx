import { Grid } from "@mui/material";
import { memo, useMemo } from "react";

import type { Claim, ClaimStatus } from "../api/claimsApi";
import StatCard from "./StatCard";

type ClaimStatusSummaryProps = {
  claims: Claim[];
};

const STATUS_CARDS: Array<{ status: ClaimStatus; label: string; color: string }> = [
  { status: "PENDING", label: "Pending", color: "warning.main" },
  { status: "APPROVED", label: "Approved", color: "success.main" },
  { status: "REJECTED", label: "Rejected", color: "error.main" },
];

// Claim Status section: a running count of every status a claim can be in,
// computed from the same claims list the history table renders below it.
function ClaimStatusSummary({ claims }: ClaimStatusSummaryProps) {
  const counts = useMemo(() => {
    return claims.reduce(
      (acc, claim) => {
        acc[claim.status] = (acc[claim.status] ?? 0) + 1;
        return acc;
      },
      { PENDING: 0, APPROVED: 0, REJECTED: 0 } as Record<ClaimStatus, number>,
    );
  }, [claims]);

  return (
    <Grid container spacing={2} sx={{ mb: 3 }}>
      {STATUS_CARDS.map(({ status, label, color }) => (
        <Grid key={status} size={{ xs: 12, sm: 4 }}>
          <StatCard label={label} value={counts[status]} color={color} />
        </Grid>
      ))}
    </Grid>
  );
}

export default memo(ClaimStatusSummary);
