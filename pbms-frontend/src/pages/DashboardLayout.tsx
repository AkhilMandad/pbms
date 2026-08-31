import { AppBar, Box, Button, Toolbar, Typography } from "@mui/material";
import { Link as RouterLink, Outlet } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

// Parent route for everything under /dashboard. Its child routes (index,
// members, members/:memberId — see App.tsx) render into <Outlet /> below,
// while the AppBar/nav stays mounted across all of them.
export default function DashboardLayout() {
  const { user, logout } = useAuth();

  return (
    <Box>
      <AppBar position="static">
        <Toolbar sx={{ gap: 2 }}>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            PBMS
          </Typography>
          <Button color="inherit" component={RouterLink} to="/dashboard">
            Overview
          </Button>
          <Button color="inherit" component={RouterLink} to="/dashboard/members">
            Members
          </Button>
          <Button color="inherit" component={RouterLink} to="/dashboard/drugs">
            Drug Formulary
          </Button>
          <Typography variant="body2">{user?.username}</Typography>
          <Button color="inherit" onClick={logout}>
            Log out
          </Button>
        </Toolbar>
      </AppBar>

      <Outlet />
    </Box>
  );
}
