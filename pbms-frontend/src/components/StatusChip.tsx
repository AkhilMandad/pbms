import { Chip } from "@mui/material";
import { memo } from "react";

type StatusChipProps = {
  status: "Active" | "Inactive";
};

// Shared by MembersPage/MemberDetailPage and the Drug Formulary page — both
// entities use the same "Active" | "Inactive" status shape. Small and
// rendered once per row, so React.memo is a cheap way to skip re-rendering
// rows whose status hasn't changed.
function StatusChip({ status }: StatusChipProps) {
  return <Chip size="small" color={status === "Active" ? "success" : "default"} label={status} />;
}

export default memo(StatusChip);
