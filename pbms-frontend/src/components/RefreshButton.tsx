import { Button } from "@mui/material";
import { memo } from "react";

type RefreshButtonProps = {
  isChecking: boolean;
  onRefresh: () => void;
};

// onRefresh is `checkHealth` from useHealthCheck, which is wrapped in
// useCallback with an empty dependency array (see hooks/useHealthCheck.ts) —
// that's what keeps it referentially stable across polls. Without that
// useCallback, this React.memo would be defeated: a new onRefresh function
// on every render would make the props "different" every time.
function RefreshButton({ isChecking, onRefresh }: RefreshButtonProps) {
  return (
    <Button size="small" variant="outlined" onClick={onRefresh} disabled={isChecking}>
      {isChecking ? "Checking..." : "Refresh"}
    </Button>
  );
}

export default memo(RefreshButton);
