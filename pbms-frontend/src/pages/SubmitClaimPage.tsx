import { useState } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  List,
  ListItem,
  ListItemText,
  Typography,
} from "@mui/material";
import type { AlertColor } from "@mui/material";

import { claimsApi, type Claim, type ClaimInput, type ClaimStatus } from "../api/claimsApi";
import ClaimForm from "../components/ClaimForm";
import ClaimStatusChip from "../components/ClaimStatusChip";

const EMPTY_VALUES: ClaimInput = {
  claimId: "",
  memberId: "",
  memberName: "",
  pharmacyId: "",
  drugName: "",
  prescriptionNumber: "",
  quantity: 0,
  daysSupply: 0,
  prescriptionDate: "",
  claimAmount: 0,
};

const FIELD_NAMES = [
  "claimId",
  "memberId",
  "memberName",
  "pharmacyId",
  "drugName",
  "prescriptionNumber",
  "quantity",
  "daysSupply",
  "prescriptionDate",
  "claimAmount",
] as const;

// Conditional rendering by claim status: each outcome gets its own alert
// severity and headline, since "approved" and "pending review" both count as
// non-errors but mean very different things to the pharmacy submitting the claim.
const RESULT_SEVERITY: Record<ClaimStatus, AlertColor> = {
  APPROVED: "success",
  PENDING: "info",
  REJECTED: "warning",
};

const RESULT_HEADLINE: Record<ClaimStatus, string> = {
  APPROVED: "was",
  PENDING: "is",
  REJECTED: "was",
};

export default function SubmitClaimPage() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [result, setResult] = useState<Claim | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ClaimInput>({
    mode: "onBlur",
    defaultValues: EMPTY_VALUES,
  });

  const onSubmit = async (values: ClaimInput) => {
    setServerError(null);
    setResult(null);
    try {
      const claim = await claimsApi.submit(values);
      setResult(claim);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        const data = error.response?.data as Record<string, string> | undefined;

        if (status === 400 && data) {
          let mapped = false;
          (Object.keys(data) as Array<(typeof FIELD_NAMES)[number]>).forEach((field) => {
            const message = data[field];
            if (!message || !FIELD_NAMES.includes(field)) return;
            setError(field, { message });
            mapped = true;
          });
          if (mapped) return;
        }
      }
      setServerError("Failed to submit claim. Please try again.");
    }
  };

  const handleSubmitAnother = () => {
    setResult(null);
    setServerError(null);
    reset(EMPTY_VALUES);
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h5" sx={{ mb: 3 }}>
        Submit Claim
      </Typography>

      <Card>
        <CardContent>
          {result ? (
            <Box>
              <Alert severity={RESULT_SEVERITY[result.status]} sx={{ mb: 2 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  Claim {result.claimId} {RESULT_HEADLINE[result.status]}
                  <ClaimStatusChip status={result.status} />
                </Box>
              </Alert>
              {result.status === "PENDING" && (
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  This claim needs a reviewer's sign-off before it can be dispensed.
                </Typography>
              )}
              {result.reasons.length > 0 && (
                <List dense>
                  {result.reasons.map((reason) => (
                    <ListItem key={reason} sx={{ py: 0 }}>
                      <ListItemText primary={reason} />
                    </ListItem>
                  ))}
                </List>
              )}
              <Button variant="contained" sx={{ mt: 2 }} onClick={handleSubmitAnother}>
                Submit Another Claim
              </Button>
            </Box>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              {serverError && (
                <Alert severity="error" sx={{ mb: 2.5 }}>
                  {serverError}
                </Alert>
              )}

              <ClaimForm register={register} errors={errors} />

              <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 3 }}>
                <Button type="submit" variant="contained" disabled={isSubmitting}>
                  {isSubmitting ? <CircularProgress size={22} color="inherit" /> : "Submit Claim"}
                </Button>
              </Box>
            </form>
          )}
        </CardContent>
      </Card>
    </Container>
  );
}
