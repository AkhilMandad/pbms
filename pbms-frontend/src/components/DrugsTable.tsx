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

import type { Drug } from "../api/drugsApi";
import StatusChip from "./StatusChip";

type DrugsTableProps = {
  drugs: Drug[];
  onEdit: (drug: Drug) => void;
  onDelete: (drug: Drug) => void;
};

const COLUMN_COUNT = 9;

// Purely presentational, mirroring MembersTable: the Drug Formulary page owns
// the data, search/filter state, and dialogs, so this component stays free
// of state and can be reused wherever a list of drugs needs to be rendered.
function DrugsTable({ drugs, onEdit, onDelete }: DrugsTableProps) {
  return (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Drug ID</TableCell>
            <TableCell>Drug Name</TableCell>
            <TableCell>Generic Name</TableCell>
            <TableCell>Brand Name</TableCell>
            <TableCell>Drug Category</TableCell>
            <TableCell>Dosage</TableCell>
            <TableCell>Formulary Tier</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {drugs.map((drug) => (
            <TableRow key={drug.id} hover>
              <TableCell>{drug.id}</TableCell>
              <TableCell>{drug.name}</TableCell>
              <TableCell>{drug.genericName}</TableCell>
              <TableCell>{drug.brandName}</TableCell>
              <TableCell>{drug.category}</TableCell>
              <TableCell>{drug.dosage}</TableCell>
              <TableCell>{drug.formularyTier}</TableCell>
              <TableCell>
                <StatusChip status={drug.status} />
              </TableCell>
              <TableCell align="right">
                <Stack direction="row" spacing={1} sx={{ justifyContent: "flex-end" }}>
                  <Button size="small" onClick={() => onEdit(drug)}>
                    Edit
                  </Button>
                  <Button size="small" color="error" onClick={() => onDelete(drug)}>
                    Delete
                  </Button>
                </Stack>
              </TableCell>
            </TableRow>
          ))}
          {drugs.length === 0 && (
            <TableRow>
              <TableCell colSpan={COLUMN_COUNT} align="center">
                No drugs found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export default memo(DrugsTable);
