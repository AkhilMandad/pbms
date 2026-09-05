import {
  Chip,
  Container,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useMemo, useState } from "react";

import { usersApi } from "../api/usersApi";
import { useAsyncData } from "../hooks/useAsyncData";
import RequestState from "../components/RequestState";
import SearchBar from "../components/SearchBar";
import FilterDropdown from "../components/FilterDropdown";

type RoleFilter = "All" | "ROLE_ADMIN" | "ROLE_USER";
const ROLE_FILTER_OPTIONS: RoleFilter[] = ["All", "ROLE_ADMIN", "ROLE_USER"];

const COLUMN_COUNT = 4;

// Read-only: accounts are created through the registration flow, so this
// page only needs to list and search them for the admin dashboard.
export default function UsersPage() {
  const { data, loading, error, refetch } = useAsyncData(usersApi.list);
  const users = data ?? [];

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("All");

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter((user) => {
      const matchesQuery =
        !query ||
        user.username.toLowerCase().includes(query) ||
        user.fullName?.toLowerCase().includes(query) ||
        user.email?.toLowerCase().includes(query);
      const matchesRole = roleFilter === "All" || user.role === roleFilter;
      return matchesQuery && matchesRole;
    });
  }, [users, search, roleFilter]);

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h5" sx={{ mb: 2 }}>
        Users
      </Typography>

      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <SearchBar label="Search by username, name, or email" value={search} onChange={setSearch} />
        <FilterDropdown label="Role" value={roleFilter} options={ROLE_FILTER_OPTIONS} onChange={setRoleFilter} />
      </Stack>

      <RequestState loading={loading} error={error} onRetry={refetch}>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Username</TableCell>
                <TableCell>Full Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Role</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.id} hover>
                  <TableCell>{user.username}</TableCell>
                  <TableCell>{user.fullName}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <Chip size="small" color={user.role === "ROLE_ADMIN" ? "primary" : "default"} label={user.role} />
                  </TableCell>
                </TableRow>
              ))}
              {filteredUsers.length === 0 && (
                <TableRow>
                  <TableCell colSpan={COLUMN_COUNT} align="center">
                    No users found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </RequestState>
    </Container>
  );
}
