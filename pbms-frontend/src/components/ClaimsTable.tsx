import { memo } from "react";
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";

import type { Claim } from "../api/claimsApi";
import ClaimStatusChip from "./ClaimStatusChip";

type ClaimsTableProps = {
  claims: Claim[];
};

const COLUMN_COUNT = 9;

// Conditional rendering by claim status: an approved claim needs no
// explanation, while a pending or rejected one shows the reasons the
// adjudication rules produced.
function ClaimNotes({ claim }: { claim: Claim }) {
  if (claim.status === "APPROVED" || claim.reasons.length === 0) {
    return <Typography variant="body2" color="text.secondary">—</Typography>;
  }
  return (
    <Typography variant="body2" color={claim.status === "REJECTED" ? "error" : "text.secondary"}>
      {claim.reasons.join("; ")}
    </Typography>
  );
}

// Purely presentational, mirroring DrugsTable/MembersTable: the Claims
// History page owns the data plus search/filter state, so this component
// stays free of state and can be reused wherever a list of claims needs to
// be rendered.
function ClaimsTable({ claims }: ClaimsTableProps) {
  return (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Claim ID</TableCell>
            <TableCell>Member ID</TableCell>
            <TableCell>Member Name</TableCell>
            <TableCell>Drug Name</TableCell>
            <TableCell>Prescription Date</TableCell>
            <TableCell align="right">Quantity</TableCell>
            <TableCell align="right">Claim Amount</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Notes</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {claims.map((claim) => (
            <TableRow key={claim.id} hover>
              <TableCell>{claim.claimId}</TableCell>
              <TableCell>{claim.memberId}</TableCell>
              <TableCell>{claim.memberName}</TableCell>
              <TableCell>{claim.drugName}</TableCell>
              <TableCell>{claim.prescriptionDate}</TableCell>
              <TableCell align="right">{claim.quantity}</TableCell>
              <TableCell align="right">${claim.claimAmount.toFixed(2)}</TableCell>
              <TableCell>
                <ClaimStatusChip status={claim.status} />
              </TableCell>
              <TableCell>
                <ClaimNotes claim={claim} />
              </TableCell>
            </TableRow>
          ))}
          {claims.length === 0 && (
            <TableRow>
              <TableCell colSpan={COLUMN_COUNT} align="center">
                No claims found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export default memo(ClaimsTable);
