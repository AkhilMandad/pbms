import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import axios from "axios";
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
} from "@mui/material";

import { pharmaciesApi, type Pharmacy, type PharmacyInput } from "../api/pharmaciesApi";

type PharmacyFormDialogProps = {
  open: boolean;
  pharmacy: Pharmacy | null;
  onClose: () => void;
  onSaved: (pharmacy: Pharmacy) => void;
};

const EMPTY_VALUES: PharmacyInput = {
  name: "",
  npi: "",
  address: "",
  phone: "",
  status: "Active",
};

// Single dialog reused for both Add Pharmacy (pharmacy === null) and Edit
// Pharmacy (pharmacy set) — the only difference is the default values and
// which API call onSubmit makes, so one form avoids duplicating the field
// layout twice.
export default function PharmacyFormDialog({ open, pharmacy, onClose, onSaved }: PharmacyFormDialogProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const isEdit = pharmacy !== null;

  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PharmacyInput>({
    mode: "onBlur",
    defaultValues: EMPTY_VALUES,
  });

  // Re-seed the form whenever the dialog opens for a different pharmacy (or
  // for "Add"), since react-hook-form only reads defaultValues on mount.
  useEffect(() => {
    if (open) {
      setServerError(null);
      reset(
        pharmacy
          ? {
              name: pharmacy.name,
              npi: pharmacy.npi,
              address: pharmacy.address,
              phone: pharmacy.phone,
              status: pharmacy.status,
            }
          : EMPTY_VALUES,
      );
    }
  }, [open, pharmacy, reset]);

  const onSubmit = async (values: PharmacyInput) => {
    setServerError(null);
    try {
      const saved = isEdit
        ? await pharmaciesApi.update(pharmacy.id, values)
        : await pharmaciesApi.create(values);
      onSaved(saved);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        const data = error.response?.data as Record<string, string> | undefined;

        if (status === 400 && data) {
          let mapped = false;
          (Object.keys(data) as Array<keyof PharmacyInput>).forEach((field) => {
            const message = data[field];
            if (!message) return;
            if (field === "name" || field === "npi" || field === "address" || field === "phone" || field === "status") {
              setError(field, { message });
              mapped = true;
            }
          });
          if (mapped) return;
        }
      }
      setServerError("Failed to save pharmacy. Please try again.");
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{isEdit ? "Edit Pharmacy" : "Add Pharmacy"}</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 0.5 }}>
            {serverError && <Alert severity="error">{serverError}</Alert>}

            <TextField
              label="Pharmacy Name"
              autoFocus
              error={Boolean(errors.name)}
              helperText={errors.name?.message}
              {...register("name", { required: "Pharmacy name is required" })}
            />

            <TextField
              label="NPI"
              error={Boolean(errors.npi)}
              helperText={errors.npi?.message}
              {...register("npi", { required: "NPI is required" })}
            />

            <TextField
              label="Address"
              error={Boolean(errors.address)}
              helperText={errors.address?.message}
              {...register("address", { required: "Address is required" })}
            />

            <TextField
              label="Phone"
              error={Boolean(errors.phone)}
              helperText={errors.phone?.message}
              {...register("phone", { required: "Phone is required" })}
            />

            <Controller
              name="status"
              control={control}
              rules={{ required: "Status is required" }}
              render={({ field }) => (
                <FormControl error={Boolean(errors.status)}>
                  <InputLabel id="pharmacy-status-label">Status</InputLabel>
                  <Select labelId="pharmacy-status-label" label="Status" {...field}>
                    <MenuItem value="Active">Active</MenuItem>
                    <MenuItem value="Inactive">Inactive</MenuItem>
                  </Select>
                  {errors.status && <FormHelperText>{errors.status.message}</FormHelperText>}
                </FormControl>
              )}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={isSubmitting}>
            {isSubmitting ? <CircularProgress size={22} color="inherit" /> : "Save"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
