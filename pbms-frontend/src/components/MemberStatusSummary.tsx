import { Grid } from "@mui/material";
import { memo, useMemo } from "react";

import type { Member } from "../api/membersApi";
import StatCard from "./StatCard";

type MemberStatusSummaryProps = {
  members: Member[];
};

const STATUS_CARDS: Array<{ status: Member["status"]; label: string; color: string }> = [
  { status: "Active", label: "Active Members", color: "success.main" },
  { status: "Inactive", label: "Inactive Members", color: "text.secondary" },
];

// Member Status section: a running count of every status a member can be in,
// computed from the same members list the Members page's table renders.
function MemberStatusSummary({ members }: MemberStatusSummaryProps) {
  const counts = useMemo(() => {
    return members.reduce(
      (acc, member) => {
        acc[member.status] = (acc[member.status] ?? 0) + 1;
        return acc;
      },
      { Active: 0, Inactive: 0 } as Record<Member["status"], number>,
    );
  }, [members]);

  return (
    <Grid container spacing={2}>
      {STATUS_CARDS.map(({ status, label, color }) => (
        <Grid key={status} size={{ xs: 12, sm: 6 }}>
          <StatCard label={label} value={counts[status]} color={color} />
        </Grid>
      ))}
    </Grid>
  );
}

export default memo(MemberStatusSummary);
