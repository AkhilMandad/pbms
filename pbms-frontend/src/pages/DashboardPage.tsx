import { AppBar, Box, Button, Container, Toolbar, Typography } from "@mui/material";

import { useAuth } from "../context/AuthContext";

export default function DashboardPage() {
  const { user, logout } = useAuth();

  return (
    <Box>
      <AppBar position="static">
        <Toolbar sx={{ gap: 2 }}>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            PBMS
          </Typography>
          <Typography variant="body2">{user?.username}</Typography>
          <Button color="inherit" onClick={logout}>
            Log out
          </Button>
        </Toolbar>
      </AppBar>

      <Container sx={{ py: 4 }}>
        <Typography variant="h5" gutterBottom>
          Welcome back, {user?.username}
        </Typography>
        <Typography color="text.secondary">Role: {user?.role}</Typography>
      </Container>
    </Box>
  );
}
