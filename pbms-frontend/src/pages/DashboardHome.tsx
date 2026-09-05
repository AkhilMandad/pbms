import { Box, Button, Container, Grid, Paper, Stack, Typography } from "@mui/material";
import { useMemo } from "react";
import { Link as RouterLink } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { useHealthCheck } from "../hooks/useHealthCheck";
import { useAsyncData } from "../hooks/useAsyncData";
import { membersApi } from "../api/membersApi";
import { drugsApi } from "../api/drugsApi";
import { pharmaciesApi } from "../api/pharmaciesApi";
import { claimsApi } from "../api/claimsApi";
import SystemStatusPanel from "../components/SystemStatusPanel";
import RequestState from "../components/RequestState";
import StatCard from "../components/StatCard";
import MemberStatusSummary from "../components/MemberStatusSummary";
import ClaimStatusChart from "../components/ClaimStatusChart";
import ClaimsTable from "../components/ClaimsTable";

const RECENT_CLAIMS_LIMIT = 5;

async function fetchDashboardSummary() {
  const [members, drugs, pharmacies, claims] = await Promise.all([
    membersApi.list(),
    drugsApi.list(),
    pharmaciesApi.list(),
    claimsApi.list(),
  ]);
  return { members, drugs, pharmacies, claims };
}

// Index route for /dashboard — rendered inside DashboardLayout's <Outlet />.
// Pulls every module's data through its own Axios service function
// (membersApi/drugsApi/pharmaciesApi/claimsApi) rather than talking to the
// backend directly, so this page stays a consumer of those services.
export default function DashboardHome() {
  const { user } = useAuth();
  const { health, error: healthError, isChecking, refresh } = useHealthCheck();
  const { data, loading, error, refetch } = useAsyncData(fetchDashboardSummary);

  const members = data?.members ?? [];
  const drugs = data?.drugs ?? [];
  const pharmacies = data?.pharmacies ?? [];
  const claims = data?.claims ?? [];

  // claimsApi.list() already returns claims sorted newest-first, so the
  // first N are the most recent ones.
  const recentClaims = useMemo(() => claims.slice(0, RECENT_CLAIMS_LIMIT), [claims]);

  const cards = useMemo(
    () => [
      { label: "Total Members", value: members.length },
      { label: "Active Members", value: members.filter((m) => m.status === "Active").length, color: "success.main" },
      { label: "Total Drugs", value: drugs.length },
      {
        label: "Active Pharmacies",
        value: pharmacies.filter((p) => p.status === "Active").length,
        color: "success.main",
      },
      { label: "Pending Claims", value: claims.filter((c) => c.status === "PENDING").length, color: "warning.main" },
      {
        label: "Approved Claims",
        value: claims.filter((c) => c.status === "APPROVED").length,
        color: "success.main",
      },
      { label: "Rejected Claims", value: claims.filter((c) => c.status === "REJECTED").length, color: "error.main" },
    ],
    [members, drugs, pharmacies, claims],
  );

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h5" gutterBottom>
        Welcome back, {user?.username}
      </Typography>
      <Typography color="text.secondary" gutterBottom>
        Role: {user?.role}
      </Typography>

      <Box sx={{ mt: 2, mb: 3 }}>
        <SystemStatusPanel health={health} error={healthError} isChecking={isChecking} onRefresh={refresh} />
      </Box>

      <RequestState loading={loading} error={error} onRetry={refetch}>
        <Grid container spacing={2}>
          {cards.map((card) => (
            <Grid key={card.label} size={{ xs: 12, sm: 6, md: 4 }}>
              <StatCard label={card.label} value={card.value} color={card.color} />
            </Grid>
          ))}
        </Grid>

        <Grid container spacing={3} sx={{ mt: 0.5 }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper variant="outlined" sx={{ p: 2.5, height: "100%" }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Member Status
              </Typography>
              <MemberStatusSummary members={members} />
            </Paper>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <Paper variant="outlined" sx={{ p: 2.5, height: "100%" }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Claim Status
              </Typography>
              <ClaimStatusChart claims={claims} />
            </Paper>
          </Grid>
        </Grid>

        <Box sx={{ mt: 3 }}>
          <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", mb: 1.5 }}>
            <Typography variant="h6">Recent Claims</Typography>
            <Button component={RouterLink} to="/dashboard/claims" size="small">
              View All
            </Button>
          </Stack>
          <ClaimsTable claims={recentClaims} />
        </Box>
      </RequestState>
    </Container>
  );
}
