import { Box, Container, Typography } from "@mui/material";

import { useAuth } from "../context/AuthContext";
import { useHealthCheck } from "../hooks/useHealthCheck";
import SystemStatusPanel from "../components/SystemStatusPanel";

// Index route for /dashboard — rendered inside DashboardLayout's <Outlet />.
export default function DashboardHome() {
  const { user } = useAuth();
  const { health, error, isChecking, refresh } = useHealthCheck();

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h5" gutterBottom>
        Welcome back, {user?.username}
      </Typography>
      <Typography color="text.secondary" gutterBottom>
        Role: {user?.role}
      </Typography>

      <Box sx={{ mt: 2 }}>
        <SystemStatusPanel
          health={health}
          error={error}
          isChecking={isChecking}
          onRefresh={refresh}
        />
      </Box>
    </Container>
  );
}
