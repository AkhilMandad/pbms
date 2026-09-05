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

import type { Pharmacy } from "../api/pharmaciesApi";
import StatusChip from "./StatusChip";

type PharmaciesTableProps = {
  pharmacies: Pharmacy[];
  onEdit: (pharmacy: Pharmacy) => void;
  onDelete: (pharmacy: Pharmacy) => void;
};

const COLUMN_COUNT = 7;

// Purely presentational, mirroring DrugsTable/MembersTable: the Pharmacies
// page owns the data, search/filter state, and dialogs, so this component
// stays free of state and can be reused wherever a list of pharmacies needs
// to be rendered.
function PharmaciesTable({ pharmacies, onEdit, onDelete }: PharmaciesTableProps) {
  return (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Pharmacy ID</TableCell>
            <TableCell>Pharmacy Name</TableCell>
            <TableCell>NPI</TableCell>
            <TableCell>Address</TableCell>
            <TableCell>Phone</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {pharmacies.map((pharmacy) => (
            <TableRow key={pharmacy.id} hover>
              <TableCell>{pharmacy.id}</TableCell>
              <TableCell>{pharmacy.name}</TableCell>
              <TableCell>{pharmacy.npi}</TableCell>
              <TableCell>{pharmacy.address}</TableCell>
              <TableCell>{pharmacy.phone}</TableCell>
              <TableCell>
                <StatusChip status={pharmacy.status} />
              </TableCell>
              <TableCell align="right">
                <Stack direction="row" spacing={1} sx={{ justifyContent: "flex-end" }}>
                  <Button size="small" onClick={() => onEdit(pharmacy)}>
                    Edit
                  </Button>
                  <Button size="small" color="error" onClick={() => onDelete(pharmacy)}>
                    Delete
                  </Button>
                </Stack>
              </TableCell>
            </TableRow>
          ))}
          {pharmacies.length === 0 && (
            <TableRow>
              <TableCell colSpan={COLUMN_COUNT} align="center">
                No pharmacies found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export default memo(PharmaciesTable);
