import { useState } from "react";
import { AppBar, Box, IconButton, Toolbar, Typography, useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { Outlet } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import Sidebar, { SIDEBAR_WIDTH } from "../components/Sidebar";

// Parent route for everything under /dashboard. Its child routes (index,
// members, claims, ... — see App.tsx) render into <Outlet /> below, while the
// AppBar and Sidebar stay mounted across all of them.
//
// The sidebar stays a permanent panel down to tablet width (the "sm"
// breakpoint, 600px) — a 240px rail still leaves comfortable room for tablet
// content. Only phone-width screens collapse it into a slide-over drawer,
// toggled from the hamburger button that only appears there.
export default function DashboardLayout() {
  const { user } = useAuth();
  const theme = useTheme();
  const showPermanentSidebar = useMediaQuery(theme.breakpoints.up("sm"));
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <Box sx={{ display: "flex" }}>
      <AppBar position="fixed" sx={{ zIndex: (t) => t.zIndex.drawer + 1 }}>
        <Toolbar sx={{ gap: 2 }}>
          {!showPermanentSidebar && (
            <IconButton
              color="inherit"
              edge="start"
              aria-label="Open navigation"
              onClick={() => setMobileOpen(true)}
            >
              ☰
            </IconButton>
          )}
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            PBMS Admin Dashboard
          </Typography>
          <Typography variant="body2">{user?.username}</Typography>
        </Toolbar>
      </AppBar>

      <Sidebar
        variant={showPermanentSidebar ? "permanent" : "temporary"}
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <Box component="main" sx={{ flexGrow: 1, minWidth: 0, width: { sm: `calc(100% - ${SIDEBAR_WIDTH}px)` } }}>
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
}
