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

import { drugsApi, type Drug, type DrugInput } from "../api/drugsApi";

type DrugFormDialogProps = {
  open: boolean;
  drug: Drug | null;
  onClose: () => void;
  onSaved: (drug: Drug) => void;
};

const EMPTY_VALUES: DrugInput = {
  name: "",
  genericName: "",
  brandName: "",
  category: "",
  dosage: "",
  formularyTier: "Tier 1",
  status: "Active",
};

// Single dialog reused for both Add Drug (drug === null) and Edit Drug
// (drug set) — the only difference is the default values and which API call
// onSubmit makes, so one form avoids duplicating the field layout twice.
export default function DrugFormDialog({ open, drug, onClose, onSaved }: DrugFormDialogProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const isEdit = drug !== null;

  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<DrugInput>({
    mode: "onBlur",
    defaultValues: EMPTY_VALUES,
  });

  // Re-seed the form whenever the dialog opens for a different drug (or for
  // "Add"), since react-hook-form only reads defaultValues on mount.
  useEffect(() => {
    if (open) {
      setServerError(null);
      reset(
        drug
          ? {
              name: drug.name,
              genericName: drug.genericName,
              brandName: drug.brandName,
              category: drug.category,
              dosage: drug.dosage,
              formularyTier: drug.formularyTier,
              status: drug.status,
            }
          : EMPTY_VALUES,
      );
    }
  }, [open, drug, reset]);

  const onSubmit = async (values: DrugInput) => {
    setServerError(null);
    try {
      const saved = isEdit ? await drugsApi.update(drug.id, values) : await drugsApi.create(values);
      onSaved(saved);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        const data = error.response?.data as Record<string, string> | undefined;

        if (status === 400 && data) {
          let mapped = false;
          (Object.keys(data) as Array<keyof DrugInput>).forEach((field) => {
            const message = data[field];
            if (!message) return;
            if (
              field === "name" ||
              field === "genericName" ||
              field === "brandName" ||
              field === "category" ||
              field === "dosage" ||
              field === "formularyTier" ||
              field === "status"
            ) {
              setError(field, { message });
              mapped = true;
            }
          });
          if (mapped) return;
        }
      }
      setServerError("Failed to save drug. Please try again.");
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{isEdit ? "Edit Drug" : "Add Drug"}</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 0.5 }}>
            {serverError && <Alert severity="error">{serverError}</Alert>}

            <TextField
              label="Drug Name"
              autoFocus
              error={Boolean(errors.name)}
              helperText={errors.name?.message}
              {...register("name", { required: "Drug name is required" })}
            />

            <TextField
              label="Generic Name"
              error={Boolean(errors.genericName)}
              helperText={errors.genericName?.message}
              {...register("genericName", { required: "Generic name is required" })}
            />

            <TextField
              label="Brand Name"
              error={Boolean(errors.brandName)}
              helperText={errors.brandName?.message}
              {...register("brandName", { required: "Brand name is required" })}
            />

            <TextField
              label="Drug Category"
              error={Boolean(errors.category)}
              helperText={errors.category?.message}
              {...register("category", { required: "Drug category is required" })}
            />

            <TextField
              label="Dosage"
              error={Boolean(errors.dosage)}
              helperText={errors.dosage?.message}
              {...register("dosage", { required: "Dosage is required" })}
            />

            <Controller
              name="formularyTier"
              control={control}
              rules={{ required: "Formulary tier is required" }}
              render={({ field }) => (
                <FormControl error={Boolean(errors.formularyTier)}>
                  <InputLabel id="formulary-tier-label">Formulary Tier</InputLabel>
                  <Select labelId="formulary-tier-label" label="Formulary Tier" {...field}>
                    <MenuItem value="Tier 1">Tier 1</MenuItem>
                    <MenuItem value="Tier 2">Tier 2</MenuItem>
                    <MenuItem value="Tier 3">Tier 3</MenuItem>
                    <MenuItem value="Tier 4">Tier 4</MenuItem>
                  </Select>
                  {errors.formularyTier && <FormHelperText>{errors.formularyTier.message}</FormHelperText>}
                </FormControl>
              )}
            />

            <Controller
              name="status"
              control={control}
              rules={{ required: "Status is required" }}
              render={({ field }) => (
                <FormControl error={Boolean(errors.status)}>
                  <InputLabel id="drug-status-label">Status</InputLabel>
                  <Select labelId="drug-status-label" label="Status" {...field}>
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
