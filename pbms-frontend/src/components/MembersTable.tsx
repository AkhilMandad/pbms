import { memo } from "react";
import {
  Button,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

import type { Member } from "../api/membersApi";
import StatusChip from "./StatusChip";

type MembersTableProps = {
  members: Member[];
  onEdit: (member: Member) => void;
  onDelete: (member: Member) => void;
};

const COLUMN_COUNT = 7;

// Purely presentational: MembersPage owns the data, search/filter state, and
// dialogs, so this component can be reused anywhere a list of members needs
// to be rendered (e.g. a future "members in this plan" view) without pulling
// in that page's state.
function MembersTable({ members, onEdit, onDelete }: MembersTableProps) {
  return (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Member ID</TableCell>
            <TableCell>Member Name</TableCell>
            <TableCell>Date of Birth</TableCell>
            <TableCell>Gender</TableCell>
            <TableCell>Insurance Plan</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {members.map((member) => (
            <TableRow key={member.id} hover>
              <TableCell>{member.id}</TableCell>
              <TableCell>
                <RouterLink to={`/dashboard/members/${member.id}`}>{member.name}</RouterLink>
              </TableCell>
              <TableCell>{member.dateOfBirth}</TableCell>
              <TableCell>{member.gender}</TableCell>
              <TableCell>{member.plan}</TableCell>
              <TableCell>
                <StatusChip status={member.status} />
              </TableCell>
              <TableCell align="right">
                <Stack direction="row" spacing={1} sx={{ justifyContent: "flex-end" }}>
                  <Button size="small" onClick={() => onEdit(member)}>
                    Edit
                  </Button>
                  <Button size="small" color="error" onClick={() => onDelete(member)}>
                    Delete
                  </Button>
                </Stack>
              </TableCell>
            </TableRow>
          ))}
          {members.length === 0 && (
            <TableRow>
              <TableCell colSpan={COLUMN_COUNT} align="center">
                No members found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export default memo(MembersTable);
