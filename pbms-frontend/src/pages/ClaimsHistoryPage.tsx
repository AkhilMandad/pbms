import { Button, Container, Stack, Typography } from "@mui/material";
import { useMemo, useState } from "react";
import { Link as RouterLink } from "react-router-dom";

import { claimsApi, type Claim, type ClaimStatus } from "../api/claimsApi";
import { useAsyncData } from "../hooks/useAsyncData";
import RequestState from "../components/RequestState";
import ClaimsTable from "../components/ClaimsTable";
import ClaimStatusSummary from "../components/ClaimStatusSummary";
import SearchBar from "../components/SearchBar";
import FilterDropdown from "../components/FilterDropdown";

type StatusFilter = "All" | ClaimStatus;
const STATUS_FILTER_OPTIONS: StatusFilter[] = ["All", "PENDING", "APPROVED", "REJECTED"];

export default function ClaimsHistoryPage() {
  const { data, loading, error, refetch } = useAsyncData(claimsApi.list);
  const claims = data ?? [];

  // Local UI state: the search box and status filter only affect this page,
  // so they don't belong anywhere shared — plain useState is the right tool.
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");

  // Derived state: `filteredClaims` is fully computed from `claims`, `search`,
  // and `statusFilter`, so it isn't its own useState — useMemo just avoids
  // re-filtering on renders where none of those changed.
  const filteredClaims = useMemo(() => {
    const query = search.trim().toLowerCase();
    return claims.filter((claim: Claim) => {
      const matchesQuery =
        !query ||
        claim.claimId.toLowerCase().includes(query) ||
        claim.memberId.toLowerCase().includes(query) ||
        claim.drugName.toLowerCase().includes(query);
      const matchesStatus = statusFilter === "All" || claim.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [claims, search, statusFilter]);

  return (
    <Container sx={{ py: 4 }}>
      <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", mb: 2 }}>
        <Typography variant="h5">Claims History</Typography>
        <Button variant="contained" component={RouterLink} to="/dashboard/claims/submit">
          Submit Claim
        </Button>
      </Stack>

      <ClaimStatusSummary claims={claims} />

      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <SearchBar label="Search by Claim ID, Member ID, or Drug Name" value={search} onChange={setSearch} />
        <FilterDropdown
          label="Status"
          value={statusFilter}
          options={STATUS_FILTER_OPTIONS}
          onChange={setStatusFilter}
        />
      </Stack>

      <RequestState loading={loading} error={error} onRetry={refetch}>
        <ClaimsTable claims={filteredClaims} />
      </RequestState>
    </Container>
  );
}
