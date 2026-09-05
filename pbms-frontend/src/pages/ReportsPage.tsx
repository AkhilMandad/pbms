import {
  Container,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useMemo } from "react";

import { membersApi } from "../api/membersApi";
import { drugsApi } from "../api/drugsApi";
import { pharmaciesApi } from "../api/pharmaciesApi";
import { claimsApi } from "../api/claimsApi";
import { useAsyncData } from "../hooks/useAsyncData";
import RequestState from "../components/RequestState";

async function fetchReportData() {
  const [members, drugs, pharmacies, claims] = await Promise.all([
    membersApi.list(),
    drugsApi.list(),
    pharmaciesApi.list(),
    claimsApi.list(),
  ]);
  return { members, drugs, pharmacies, claims };
}

function countBy<T>(items: T[], key: (item: T) => string): Array<{ label: string; count: number }> {
  const counts = new Map<string, number>();
  items.forEach((item) => {
    const label = key(item);
    counts.set(label, (counts.get(label) ?? 0) + 1);
  });
  return Array.from(counts.entries()).map(([label, count]) => ({ label, count }));
}

// A breakdown table shared by every report on this page: a category column
// next to a count column, since all four reports below are just "group these
// records by one field and count them."
function BreakdownTable({ title, rows }: { title: string; rows: Array<{ label: string; count: number }> }) {
  return (
    <Grid size={{ xs: 12, md: 6 }}>
      <Typography variant="subtitle1" sx={{ mb: 1 }}>
        {title}
      </Typography>
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Category</TableCell>
              <TableCell align="right">Count</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.label}>
                <TableCell>{row.label}</TableCell>
                <TableCell align="right">{row.count}</TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={2} align="center">
                  No data.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Grid>
  );
}

// Lightweight reporting: every breakdown here is computed client-side from
// the same list endpoints the Members/Drugs/Pharmacies/Claims pages already
// use, so it needs no dedicated reporting endpoint on the backend.
export default function ReportsPage() {
  const { data, loading, error, refetch } = useAsyncData(fetchReportData);

  const breakdowns = useMemo(() => {
    const members = data?.members ?? [];
    const drugs = data?.drugs ?? [];
    const pharmacies = data?.pharmacies ?? [];
    const claims = data?.claims ?? [];

    return {
      membersByStatus: countBy(members, (m) => m.status),
      drugsByTier: countBy(drugs, (d) => d.formularyTier),
      pharmaciesByStatus: countBy(pharmacies, (p) => p.status),
      claimsByStatus: countBy(claims, (c) => c.status),
    };
  }, [data]);

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h5" sx={{ mb: 3 }}>
        Reports
      </Typography>

      <RequestState loading={loading} error={error} onRetry={refetch}>
        <Grid container spacing={3}>
          <BreakdownTable title="Members by Status" rows={breakdowns.membersByStatus} />
          <BreakdownTable title="Drugs by Formulary Tier" rows={breakdowns.drugsByTier} />
          <BreakdownTable title="Pharmacies by Status" rows={breakdowns.pharmaciesByStatus} />
          <BreakdownTable title="Claims by Status" rows={breakdowns.claimsByStatus} />
        </Grid>
      </RequestState>
    </Container>
  );
}
