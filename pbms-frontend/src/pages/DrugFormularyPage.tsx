import {
  Button,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
  Typography,
} from "@mui/material";
import { useCallback, useEffect, useMemo, useState } from "react";

import { drugsApi, type Drug } from "../api/drugsApi";
import { useAsyncData } from "../hooks/useAsyncData";
import RequestState from "../components/RequestState";
import DrugsTable from "../components/DrugsTable";
import DrugFormDialog from "../components/DrugFormDialog";
import SearchBar from "../components/SearchBar";
import FilterDropdown from "../components/FilterDropdown";

type TierFilter = "All" | Drug["formularyTier"];
type StatusFilter = "All" | Drug["status"];

const TIER_FILTER_OPTIONS: TierFilter[] = ["All", "Tier 1", "Tier 2", "Tier 3", "Tier 4"];
const STATUS_FILTER_OPTIONS: StatusFilter[] = ["All", "Active", "Inactive"];

export default function DrugFormularyPage() {
  const { data, loading, error, refetch } = useAsyncData(drugsApi.list);

  // The fetched list is copied into its own state so add/edit/delete can
  // update the drugs shown on screen immediately (no extra round trip to
  // re-fetch the whole list after every mutation).
  const [drugs, setDrugs] = useState<Drug[]>([]);

  useEffect(() => {
    if (data) setDrugs(data);
  }, [data]);

  // Local UI state: the search box and filters only affect this page, so
  // they don't belong anywhere shared — plain useState is the right tool.
  const [search, setSearch] = useState("");
  const [tierFilter, setTierFilter] = useState<TierFilter>("All");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");

  // Dialog state: `null` closed, `undefined` add mode, a Drug for edit mode.
  const [formDrug, setFormDrug] = useState<Drug | null | undefined>(null);
  const [drugToDelete, setDrugToDelete] = useState<Drug | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Derived state: `filteredDrugs` is fully computed from `drugs`, `search`,
  // `tierFilter`, and `statusFilter`, so it isn't its own useState — useMemo
  // just avoids re-filtering on renders where none of those changed.
  const filteredDrugs = useMemo(() => {
    const query = search.trim().toLowerCase();
    return drugs.filter((drug) => {
      const matchesQuery =
        !query || drug.id.toLowerCase().includes(query) || drug.name.toLowerCase().includes(query);
      const matchesTier = tierFilter === "All" || drug.formularyTier === tierFilter;
      const matchesStatus = statusFilter === "All" || drug.status === statusFilter;
      return matchesQuery && matchesTier && matchesStatus;
    });
  }, [drugs, search, tierFilter, statusFilter]);

  const handleFormSaved = useCallback((saved: Drug) => {
    setDrugs((prev) => {
      const exists = prev.some((drug) => drug.id === saved.id);
      return exists ? prev.map((drug) => (drug.id === saved.id ? saved : drug)) : [...prev, saved];
    });
    setFormDrug(null);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!drugToDelete) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await drugsApi.remove(drugToDelete.id);
      setDrugs((prev) => prev.filter((drug) => drug.id !== drugToDelete.id));
      setDrugToDelete(null);
    } catch {
      setDeleteError("Failed to delete drug. Please try again.");
    } finally {
      setDeleting(false);
    }
  }, [drugToDelete]);

  return (
    <Container sx={{ py: 4 }}>
      <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", mb: 2 }}>
        <Typography variant="h5">Drug Formulary</Typography>
        <Button variant="contained" onClick={() => setFormDrug(undefined)}>
          Add Drug
        </Button>
      </Stack>

      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <SearchBar label="Search by Drug ID or Name" value={search} onChange={setSearch} />
        <FilterDropdown
          label="Formulary Tier"
          value={tierFilter}
          options={TIER_FILTER_OPTIONS}
          onChange={setTierFilter}
        />
        <FilterDropdown
          label="Status"
          value={statusFilter}
          options={STATUS_FILTER_OPTIONS}
          onChange={setStatusFilter}
        />
      </Stack>

      <RequestState loading={loading} error={error} onRetry={refetch}>
        <DrugsTable drugs={filteredDrugs} onEdit={setFormDrug} onDelete={setDrugToDelete} />
      </RequestState>

      <DrugFormDialog
        open={formDrug !== null}
        drug={formDrug ?? null}
        onClose={() => setFormDrug(null)}
        onSaved={handleFormSaved}
      />

      <Dialog open={drugToDelete !== null} onClose={() => setDrugToDelete(null)}>
        <DialogTitle>Delete Drug</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete {drugToDelete?.name}? This action cannot be undone.
          </DialogContentText>
          {deleteError && (
            <Typography color="error" variant="body2" sx={{ mt: 1 }}>
              {deleteError}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDrugToDelete(null)} disabled={deleting}>
            Cancel
          </Button>
          <Button color="error" onClick={handleConfirmDelete} disabled={deleting}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
