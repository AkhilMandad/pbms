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

import { membersApi, type Member } from "../api/membersApi";
import { useAsyncData } from "../hooks/useAsyncData";
import RequestState from "../components/RequestState";
import MembersTable from "../components/MembersTable";
import MemberFormDialog from "../components/MemberFormDialog";
import SearchBar from "../components/SearchBar";
import FilterDropdown from "../components/FilterDropdown";

type StatusFilter = "All" | Member["status"];
const STATUS_FILTER_OPTIONS: StatusFilter[] = ["All", "Active", "Inactive"];

export default function MembersPage() {
  const { data, loading, error, refetch } = useAsyncData(membersApi.list);

  // The fetched list is copied into its own state so add/edit/delete can
  // update the members shown on screen immediately (no extra round trip to
  // re-fetch the whole list after every mutation).
  const [members, setMembers] = useState<Member[]>([]);

  useEffect(() => {
    if (data) setMembers(data);
  }, [data]);

  // Local UI state: the search box and status filter only affect this page,
  // so they don't belong in AuthContext or anywhere shared — plain useState
  // is the right tool.
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");

  // Dialog state: `null` closed, `undefined` add mode, a Member for edit mode.
  const [formMember, setFormMember] = useState<Member | null | undefined>(null);
  const [memberToDelete, setMemberToDelete] = useState<Member | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Derived state: `filteredMembers` is fully computed from `members`,
  // `search`, and `statusFilter`, so it isn't its own useState — useMemo just
  // avoids re-filtering on renders where none of those changed.
  const filteredMembers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return members.filter((member) => {
      const matchesQuery =
        !query ||
        member.id.toLowerCase().includes(query) ||
        member.name.toLowerCase().includes(query);
      const matchesStatus = statusFilter === "All" || member.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [members, search, statusFilter]);

  const handleFormSaved = useCallback((saved: Member) => {
    setMembers((prev) => {
      const exists = prev.some((member) => member.id === saved.id);
      return exists ? prev.map((member) => (member.id === saved.id ? saved : member)) : [...prev, saved];
    });
    setFormMember(null);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!memberToDelete) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await membersApi.remove(memberToDelete.id);
      setMembers((prev) => prev.filter((member) => member.id !== memberToDelete.id));
      setMemberToDelete(null);
    } catch {
      setDeleteError("Failed to delete member. Please try again.");
    } finally {
      setDeleting(false);
    }
  }, [memberToDelete]);

  return (
    <Container sx={{ py: 4 }}>
      <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", mb: 2 }}>
        <Typography variant="h5">Members</Typography>
        <Button variant="contained" onClick={() => setFormMember(undefined)}>
          Add Member
        </Button>
      </Stack>

      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <SearchBar label="Search by Member ID or Name" value={search} onChange={setSearch} />
        <FilterDropdown
          label="Status"
          value={statusFilter}
          options={STATUS_FILTER_OPTIONS}
          onChange={setStatusFilter}
        />
      </Stack>

      <RequestState loading={loading} error={error} onRetry={refetch}>
        <MembersTable
          members={filteredMembers}
          onEdit={setFormMember}
          onDelete={setMemberToDelete}
        />
      </RequestState>

      <MemberFormDialog
        open={formMember !== null}
        member={formMember ?? null}
        onClose={() => setFormMember(null)}
        onSaved={handleFormSaved}
      />

      <Dialog open={memberToDelete !== null} onClose={() => setMemberToDelete(null)}>
        <DialogTitle>Delete Member</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete {memberToDelete?.name}? This action cannot be undone.
          </DialogContentText>
          {deleteError && (
            <Typography color="error" variant="body2" sx={{ mt: 1 }}>
              {deleteError}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMemberToDelete(null)} disabled={deleting}>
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
