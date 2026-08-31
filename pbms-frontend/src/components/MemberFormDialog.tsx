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

import { membersApi, type Member, type MemberInput } from "../api/membersApi";

type MemberFormDialogProps = {
  open: boolean;
  member: Member | null;
  onClose: () => void;
  onSaved: (member: Member) => void;
};

const EMPTY_VALUES: MemberInput = {
  name: "",
  dateOfBirth: "",
  gender: "Male",
  plan: "",
  status: "Active",
};

// Single dialog reused for both Add Member (member === null) and Edit Member
// (member set) — the only difference is the default values and which API call
// onSubmit makes, so one form avoids duplicating the field layout twice.
export default function MemberFormDialog({ open, member, onClose, onSaved }: MemberFormDialogProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const isEdit = member !== null;

  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<MemberInput>({
    mode: "onBlur",
    defaultValues: EMPTY_VALUES,
  });

  // Re-seed the form whenever the dialog opens for a different member (or for
  // "Add"), since react-hook-form only reads defaultValues on mount.
  useEffect(() => {
    if (open) {
      setServerError(null);
      reset(
        member
          ? {
              name: member.name,
              dateOfBirth: member.dateOfBirth,
              gender: member.gender,
              plan: member.plan,
              status: member.status,
            }
          : EMPTY_VALUES,
      );
    }
  }, [open, member, reset]);

  const onSubmit = async (values: MemberInput) => {
    setServerError(null);
    try {
      const saved = isEdit ? await membersApi.update(member.id, values) : await membersApi.create(values);
      onSaved(saved);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        const data = error.response?.data as Record<string, string> | undefined;

        if (status === 400 && data) {
          let mapped = false;
          (Object.keys(data) as Array<keyof MemberInput>).forEach((field) => {
            const message = data[field];
            if (!message) return;
            if (field === "name" || field === "dateOfBirth" || field === "gender" || field === "plan" || field === "status") {
              setError(field, { message });
              mapped = true;
            }
          });
          if (mapped) return;
        }
      }
      setServerError("Failed to save member. Please try again.");
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{isEdit ? "Edit Member" : "Add Member"}</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 0.5 }}>
            {serverError && <Alert severity="error">{serverError}</Alert>}

            <TextField
              label="Member Name"
              autoFocus
              error={Boolean(errors.name)}
              helperText={errors.name?.message}
              {...register("name", { required: "Name is required" })}
            />

            <TextField
              label="Date of Birth"
              type="date"
              slotProps={{ inputLabel: { shrink: true } }}
              error={Boolean(errors.dateOfBirth)}
              helperText={errors.dateOfBirth?.message}
              {...register("dateOfBirth", { required: "Date of birth is required" })}
            />

            <Controller
              name="gender"
              control={control}
              rules={{ required: "Gender is required" }}
              render={({ field }) => (
                <FormControl error={Boolean(errors.gender)}>
                  <InputLabel id="gender-label">Gender</InputLabel>
                  <Select labelId="gender-label" label="Gender" {...field}>
                    <MenuItem value="Male">Male</MenuItem>
                    <MenuItem value="Female">Female</MenuItem>
                    <MenuItem value="Other">Other</MenuItem>
                  </Select>
                  {errors.gender && <FormHelperText>{errors.gender.message}</FormHelperText>}
                </FormControl>
              )}
            />

            <TextField
              label="Insurance Plan"
              error={Boolean(errors.plan)}
              helperText={errors.plan?.message}
              {...register("plan", { required: "Insurance plan is required" })}
            />

            <Controller
              name="status"
              control={control}
              rules={{ required: "Status is required" }}
              render={({ field }) => (
                <FormControl error={Boolean(errors.status)}>
                  <InputLabel id="status-label">Status</InputLabel>
                  <Select labelId="status-label" label="Status" {...field}>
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
