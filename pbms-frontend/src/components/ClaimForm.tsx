import { Grid, TextField } from "@mui/material";
import type { FieldErrors, UseFormRegister } from "react-hook-form";

import type { ClaimInput } from "../api/claimsApi";

type ClaimFormProps = {
  register: UseFormRegister<ClaimInput>;
  errors: FieldErrors<ClaimInput>;
};

// A prescription date can't be in the future — that's a fact about the input,
// not an adjudication policy, so it's enforced here as form validation. Other
// business rules (member/drug lookups, days-supply limits, review thresholds)
// are decided by the backend and surfaced as a claim status instead.
function notInFuture(value: string) {
  if (!value) return true;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(value) <= today || "Prescription date cannot be in the future";
}

// The claim field layout, shared by any screen that needs to collect
// prescription claim details (currently the Submit Claim page). Kept free of
// submission/result state so it only ever needs a react-hook-form
// register/errors pair to render.
export default function ClaimForm({ register, errors }: ClaimFormProps) {
  return (
    <Grid container spacing={2.5}>
      <Grid size={{ xs: 12, sm: 6 }}>
        <TextField
          fullWidth
          label="Claim ID"
          autoFocus
          error={Boolean(errors.claimId)}
          helperText={errors.claimId?.message}
          {...register("claimId", { required: "Claim ID is required" })}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 6 }}>
        <TextField
          fullWidth
          label="Member ID"
          error={Boolean(errors.memberId)}
          helperText={errors.memberId?.message}
          {...register("memberId", { required: "Member ID is required" })}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 6 }}>
        <TextField
          fullWidth
          label="Member Name"
          error={Boolean(errors.memberName)}
          helperText={errors.memberName?.message}
          {...register("memberName", { required: "Member name is required" })}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 6 }}>
        <TextField
          fullWidth
          label="Pharmacy ID"
          error={Boolean(errors.pharmacyId)}
          helperText={errors.pharmacyId?.message}
          {...register("pharmacyId", { required: "Pharmacy ID is required" })}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 6 }}>
        <TextField
          fullWidth
          label="Drug Name"
          error={Boolean(errors.drugName)}
          helperText={errors.drugName?.message}
          {...register("drugName", { required: "Drug name is required" })}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 6 }}>
        <TextField
          fullWidth
          label="Prescription Number"
          error={Boolean(errors.prescriptionNumber)}
          helperText={errors.prescriptionNumber?.message}
          {...register("prescriptionNumber", { required: "Prescription number is required" })}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 6 }}>
        <TextField
          fullWidth
          type="number"
          label="Quantity"
          error={Boolean(errors.quantity)}
          helperText={errors.quantity?.message}
          slotProps={{ htmlInput: { step: 1, min: 1 } }}
          {...register("quantity", {
            required: "Quantity is required",
            valueAsNumber: true,
            validate: (value) =>
              (Number.isInteger(value) && value > 0) || "Quantity must be a whole number greater than zero",
          })}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 6 }}>
        <TextField
          fullWidth
          type="number"
          label="Days Supply"
          error={Boolean(errors.daysSupply)}
          helperText={errors.daysSupply?.message}
          slotProps={{ htmlInput: { step: 1, min: 1 } }}
          {...register("daysSupply", {
            required: "Days supply is required",
            valueAsNumber: true,
            validate: (value) =>
              (Number.isInteger(value) && value > 0) || "Days supply must be a whole number greater than zero",
          })}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 6 }}>
        <TextField
          fullWidth
          type="date"
          label="Prescription Date"
          slotProps={{ inputLabel: { shrink: true } }}
          error={Boolean(errors.prescriptionDate)}
          helperText={errors.prescriptionDate?.message}
          {...register("prescriptionDate", {
            required: "Prescription date is required",
            validate: notInFuture,
          })}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 6 }}>
        <TextField
          fullWidth
          type="number"
          label="Claim Amount"
          error={Boolean(errors.claimAmount)}
          helperText={errors.claimAmount?.message}
          slotProps={{ htmlInput: { step: 0.01, min: 0.01 } }}
          {...register("claimAmount", {
            required: "Claim amount is required",
            valueAsNumber: true,
            validate: (value) => value > 0 || "Claim amount must be greater than zero",
          })}
        />
      </Grid>
    </Grid>
  );
}
