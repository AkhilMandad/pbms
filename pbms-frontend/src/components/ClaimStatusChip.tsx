import { Chip } from "@mui/material";
import { memo } from "react";

import type { ClaimStatus } from "../api/claimsApi";

type ClaimStatusChipProps = {
  status: ClaimStatus;
};

const STATUS_LABEL: Record<ClaimStatus, string> = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
};

// Conditional rendering by claim status: each status maps to its own chip
// color so the same three-state value reads consistently everywhere a claim
// is shown (submit result, claims history table, status summary).
function ClaimStatusChip({ status }: ClaimStatusChipProps) {
  if (status === "APPROVED") {
    return <Chip size="small" color="success" label={STATUS_LABEL[status]} />;
  }
  if (status === "REJECTED") {
    return <Chip size="small" color="error" label={STATUS_LABEL[status]} />;
  }
  return <Chip size="small" color="warning" label={STATUS_LABEL[status]} />;
}

export default memo(ClaimStatusChip);
