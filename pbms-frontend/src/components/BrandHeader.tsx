import { Avatar, Box, Typography } from "@mui/material";

export default function BrandHeader() {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 3 }}>
      <Avatar sx={{ bgcolor: "primary.main", width: 44, height: 44 }} variant="rounded">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M11 2h2v7h7v2h-7v11h-2V11H4V9h7V2z"
            fill="currentColor"
          />
        </svg>
      </Avatar>
      <Box>
        <Typography variant="h6" component="p" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
          PBMS
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Pharmacy Benefits Management System
        </Typography>
      </Box>
    </Box>
  );
}
