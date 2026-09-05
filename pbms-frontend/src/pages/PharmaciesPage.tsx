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

import { pharmaciesApi, type Pharmacy } from "../api/pharmaciesApi";
import { useAsyncData } from "../hooks/useAsyncData";
import RequestState from "../components/RequestState";
import PharmaciesTable from "../components/PharmaciesTable";
import PharmacyFormDialog from "../components/PharmacyFormDialog";
import SearchBar from "../components/SearchBar";
import FilterDropdown from "../components/FilterDropdown";

type StatusFilter = "All" | Pharmacy["status"];
const STATUS_FILTER_OPTIONS: StatusFilter[] = ["All", "Active", "Inactive"];

export default function PharmaciesPage() {
  const { data, loading, error, refetch } = useAsyncData(pharmaciesApi.list);

  // The fetched list is copied into its own state so add/edit/delete can
  // update the pharmacies shown on screen immediately (no extra round trip
  // to re-fetch the whole list after every mutation).
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>([]);

  useEffect(() => {
    if (data) setPharmacies(data);
  }, [data]);

  // Local UI state: the search box and status filter only affect this page,
  // so they don't belong anywhere shared — plain useState is the right tool.
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");

  // Dialog state: `null` closed, `undefined` add mode, a Pharmacy for edit mode.
  const [formPharmacy, setFormPharmacy] = useState<Pharmacy | null | undefined>(null);
  const [pharmacyToDelete, setPharmacyToDelete] = useState<Pharmacy | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Derived state: `filteredPharmacies` is fully computed from `pharmacies`,
  // `search`, and `statusFilter`, so it isn't its own useState — useMemo just
  // avoids re-filtering on renders where none of those changed.
  const filteredPharmacies = useMemo(() => {
    const query = search.trim().toLowerCase();
    return pharmacies.filter((pharmacy) => {
      const matchesQuery =
        !query ||
        pharmacy.id.toLowerCase().includes(query) ||
        pharmacy.name.toLowerCase().includes(query) ||
        pharmacy.npi.toLowerCase().includes(query);
      const matchesStatus = statusFilter === "All" || pharmacy.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [pharmacies, search, statusFilter]);

  const handleFormSaved = useCallback((saved: Pharmacy) => {
    setPharmacies((prev) => {
      const exists = prev.some((pharmacy) => pharmacy.id === saved.id);
      return exists ? prev.map((pharmacy) => (pharmacy.id === saved.id ? saved : pharmacy)) : [...prev, saved];
    });
    setFormPharmacy(null);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!pharmacyToDelete) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await pharmaciesApi.remove(pharmacyToDelete.id);
      setPharmacies((prev) => prev.filter((pharmacy) => pharmacy.id !== pharmacyToDelete.id));
      setPharmacyToDelete(null);
    } catch {
      setDeleteError("Failed to delete pharmacy. Please try again.");
    } finally {
      setDeleting(false);
    }
  }, [pharmacyToDelete]);

  return (
    <Container sx={{ py: 4 }}>
      <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", mb: 2 }}>
        <Typography variant="h5">Pharmacies</Typography>
        <Button variant="contained" onClick={() => setFormPharmacy(undefined)}>
          Add Pharmacy
        </Button>
      </Stack>

      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <SearchBar label="Search by Pharmacy ID, Name, or NPI" value={search} onChange={setSearch} />
        <FilterDropdown
          label="Status"
          value={statusFilter}
          options={STATUS_FILTER_OPTIONS}
          onChange={setStatusFilter}
        />
      </Stack>

      <RequestState loading={loading} error={error} onRetry={refetch}>
        <PharmaciesTable pharmacies={filteredPharmacies} onEdit={setFormPharmacy} onDelete={setPharmacyToDelete} />
      </RequestState>

      <PharmacyFormDialog
        open={formPharmacy !== null}
        pharmacy={formPharmacy ?? null}
        onClose={() => setFormPharmacy(null)}
        onSaved={handleFormSaved}
      />

      <Dialog open={pharmacyToDelete !== null} onClose={() => setPharmacyToDelete(null)}>
        <DialogTitle>Delete Pharmacy</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete {pharmacyToDelete?.name}? This action cannot be undone.
          </DialogContentText>
          {deleteError && (
            <Typography color="error" variant="body2" sx={{ mt: 1 }}>
              {deleteError}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPharmacyToDelete(null)} disabled={deleting}>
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
