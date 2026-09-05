import { Divider, Drawer, List, ListItemButton, ListItemText, Toolbar } from "@mui/material";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

export const SIDEBAR_WIDTH = 240;

type NavItem = { label: string; path: string };

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", path: "/dashboard" },
  { label: "Members", path: "/dashboard/members" },
  { label: "Drugs Formulary", path: "/dashboard/drugs" },
  { label: "Claims", path: "/dashboard/claims" },
  { label: "Pharmacies", path: "/dashboard/pharmacies" },
  { label: "Reports", path: "/dashboard/reports" },
  { label: "Users", path: "/dashboard/users" },
];

type SidebarProps = {
  variant: "permanent" | "temporary";
  open: boolean;
  onClose: () => void;
};

// The Admin Dashboard's primary navigation: a permanent panel on desktop, a
// slide-over drawer on narrower screens (toggled from DashboardLayout's
// AppBar), so the same nav list works down to phone widths.
export default function Sidebar({ variant, open, onClose }: SidebarProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const isActive = (path: string) => (path === "/dashboard" ? pathname === path : pathname.startsWith(path));

  return (
    <Drawer
      variant={variant}
      open={variant === "permanent" ? true : open}
      onClose={onClose}
      ModalProps={variant === "temporary" ? { keepMounted: true } : undefined}
      sx={{
        width: SIDEBAR_WIDTH,
        flexShrink: 0,
        [`& .MuiDrawer-paper`]: {
          width: SIDEBAR_WIDTH,
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
        },
      }}
    >
      <Toolbar />
      <List sx={{ flexGrow: 1 }}>
        {NAV_ITEMS.map((item) => (
          <ListItemButton
            key={item.path}
            component={RouterLink}
            to={item.path}
            selected={isActive(item.path)}
            onClick={variant === "temporary" ? onClose : undefined}
          >
            <ListItemText primary={item.label} />
          </ListItemButton>
        ))}
      </List>
      <Divider />
      <List>
        <ListItemButton onClick={handleLogout}>
          <ListItemText primary="Logout" />
        </ListItemButton>
      </List>
    </Drawer>
  );
}
