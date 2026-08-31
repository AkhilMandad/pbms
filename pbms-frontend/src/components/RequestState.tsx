import { Alert, Box, Button, CircularProgress } from "@mui/material";
import type { ReactNode } from "react";

type RequestStateProps = {
  loading: boolean;
  error: string | null;
  onRetry?: () => void;
  children: ReactNode;
};

// Reusable loading/error boundary for any axios-backed view: spinner while
// loading, an error Alert (with optional retry) on failure, else children.
export default function RequestState({ loading, error, onRetry, children }: RequestStateProps) {
  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert
        severity="error"
        action={
          onRetry && (
            <Button color="inherit" size="small" onClick={onRetry}>
              Retry
            </Button>
          )
        }
      >
        {error}
      </Alert>
    );
  }

  return <>{children}</>;
}
