import { Button, Container, Stack, Typography } from "@mui/material";
import { Link as RouterLink, useParams } from "react-router-dom";

import { membersApi } from "../api/membersApi";
import { useAsyncData } from "../hooks/useAsyncData";
import RequestState from "../components/RequestState";
import StatusChip from "../components/StatusChip";

export default function MemberDetailPage() {
  const { memberId } = useParams<{ memberId: string }>();
  const {
    data: member,
    loading,
    error,
    refetch,
  } = useAsyncData(() => membersApi.get(memberId!), [memberId]);

  return (
    <Container sx={{ py: 4 }}>
      <Button component={RouterLink} to="/dashboard/members" sx={{ mb: 2 }}>
        Back to members
      </Button>

      <RequestState loading={loading} error={error} onRetry={refetch}>
        {member && (
          <>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 1 }}>
              <Typography variant="h5">{member.name}</Typography>
              <StatusChip status={member.status} />
            </Stack>
            <Typography color="text.secondary">Plan: {member.plan}</Typography>
            <Typography color="text.secondary" variant="caption" sx={{ display: "block", mt: 2 }}>
              Member ID: {memberId}
            </Typography>
          </>
        )}
      </RequestState>
    </Container>
  );
}
