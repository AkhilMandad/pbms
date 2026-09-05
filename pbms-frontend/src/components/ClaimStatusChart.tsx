import { Box, Stack, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { memo, useMemo } from "react";

import type { Claim, ClaimStatus } from "../api/claimsApi";

type ClaimStatusChartProps = {
  claims: Claim[];
};

const SIZE = 160;
const CENTER = SIZE / 2;
const RADIUS = 60;
const STROKE = 24;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const GAP = 6;

// Claim Status chart: a donut summarizing how claims split across the three
// possible statuses. Part-to-whole with only three segments is exactly what a
// donut is for; the legend beside it carries the exact counts and percentages
// so nothing is gated behind reading arc angles, and each status keeps the
// same success/warning/error tokens used everywhere else a claim status shows.
function ClaimStatusChart({ claims }: ClaimStatusChartProps) {
  const theme = useTheme();

  const counts = useMemo(() => {
    return claims.reduce(
      (acc, claim) => {
        acc[claim.status] = (acc[claim.status] ?? 0) + 1;
        return acc;
      },
      { PENDING: 0, APPROVED: 0, REJECTED: 0 } as Record<ClaimStatus, number>,
    );
  }, [claims]);

  const total = claims.length;

  const segments: Array<{ status: ClaimStatus; label: string; color: string; value: number }> = [
    { status: "APPROVED", label: "Approved", color: theme.palette.success.main, value: counts.APPROVED },
    { status: "PENDING", label: "Pending", color: theme.palette.warning.main, value: counts.PENDING },
    { status: "REJECTED", label: "Rejected", color: theme.palette.error.main, value: counts.REJECTED },
  ];

  let offset = 0;
  const arcs = segments.map((segment) => {
    const rawLength = total > 0 ? (segment.value / total) * CIRCUMFERENCE : 0;
    const length = Math.max(rawLength - GAP, 0);
    const dashOffset = -offset;
    offset += rawLength;
    return { ...segment, length, dashOffset };
  });

  return (
    <Stack direction={{ xs: "column", sm: "row" }} spacing={3} sx={{ alignItems: "center" }}>
      <Box sx={{ position: "relative", width: SIZE, height: SIZE, flexShrink: 0 }}>
        <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label="Claim status breakdown">
          <circle
            cx={CENTER}
            cy={CENTER}
            r={RADIUS}
            fill="none"
            stroke={theme.palette.action.hover}
            strokeWidth={STROKE}
          />
          {arcs.map(
            (arc) =>
              arc.value > 0 && (
                <circle
                  key={arc.status}
                  cx={CENTER}
                  cy={CENTER}
                  r={RADIUS}
                  fill="none"
                  stroke={arc.color}
                  strokeWidth={STROKE}
                  strokeDasharray={`${arc.length} ${CIRCUMFERENCE - arc.length}`}
                  strokeDashoffset={arc.dashOffset}
                  transform={`rotate(-90 ${CENTER} ${CENTER})`}
                >
                  <title>{`${arc.label}: ${arc.value}`}</title>
                </circle>
              ),
          )}
        </svg>
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Typography variant="h5">{total}</Typography>
          <Typography variant="caption" color="text.secondary">
            Total Claims
          </Typography>
        </Box>
      </Box>

      <Stack spacing={1}>
        {arcs.map((arc) => (
          <Stack key={arc.status} direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <Box sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: arc.color, flexShrink: 0 }} />
            <Typography variant="body2">
              {arc.label}: {arc.value}
              {total > 0 ? ` (${Math.round((arc.value / total) * 100)}%)` : ""}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Stack>
  );
}

export default memo(ClaimStatusChart);
