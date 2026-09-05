import { Card, CardContent, Typography } from "@mui/material";
import { memo } from "react";

type StatCardProps = {
  label: string;
  value: number;
  color?: string;
};

// A single metric tile — label over a large number — shared by any page that
// needs to show a count at a glance (dashboard summary, claim status totals).
// Kept to a fixed height so a row of these lines up regardless of label length.
function StatCard({ label, value, color = "text.primary" }: StatCardProps) {
  return (
    <Card variant="outlined" sx={{ height: "100%" }}>
      <CardContent>
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
        <Typography variant="h4" sx={{ color }}>
          {value}
        </Typography>
      </CardContent>
    </Card>
  );
}

export default memo(StatCard);
