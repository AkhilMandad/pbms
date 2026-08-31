import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  FormControl,
  FormHelperText,
  InputLabel,
  Link,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import client from "../api/client";
import BrandHeader from "../components/BrandHeader";

type RegistrationForm = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegistrationPage() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    register,
    handleSubmit,
    watch,
    trigger,
    getValues,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationForm>({
    mode: "onBlur",
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: "",
    },
  });

  const password = watch("password");

  // Confirm Password only revalidates when it changes on its own; re-check it
  // whenever Password changes so a stale "do not match" error clears (or appears).
  useEffect(() => {
    if (getValues("confirmPassword")) {
      trigger("confirmPassword");
    }
  }, [password, getValues, trigger]);

  const onSubmit = async (values: RegistrationForm) => {
    setServerError(null);
    try {
      await client.post("/api/auth/register", {
        fullName: values.fullName,
        email: values.email,
        password: values.password,
        confirmPassword: values.confirmPassword,
        role: values.role,
      });
      navigate("/login", { replace: true, state: { registered: true } });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        const data = error.response?.data as Record<string, string> | undefined;

        if (status === 409) {
          setError("email", { message: data?.error ?? "This email is already registered." });
          return;
        }

        if (status === 400 && data) {
          const fieldErrors = data as Partial<Record<keyof RegistrationForm | "passwordConfirmed", string>>;
          let mapped = false;
          (Object.keys(fieldErrors) as Array<keyof typeof fieldErrors>).forEach((field) => {
            const message = fieldErrors[field];
            if (!message) return;
            if (field === "passwordConfirmed") {
              setError("confirmPassword", { message });
              mapped = true;
            } else if (field === "fullName" || field === "email" || field === "password" || field === "confirmPassword" || field === "role") {
              setError(field, { message });
              mapped = true;
            }
          });
          if (mapped) return;
        }
      }
      setServerError("Cannot reach the server. Is the backend running on port 8080?");
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center", p: 2 }}>
      <Card sx={{ width: 460, maxWidth: "100%" }} elevation={3}>
        <CardContent sx={{ p: 4 }}>
          <BrandHeader />
          <Typography variant="h5" component="h1" sx={{ mb: 3 }}>
            Create an account
          </Typography>

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <Stack spacing={2.5}>
              {serverError && <Alert severity="error">{serverError}</Alert>}

              <TextField
                label="Full Name"
                autoComplete="name"
                autoFocus
                error={Boolean(errors.fullName)}
                helperText={errors.fullName?.message}
                {...register("fullName", {
                  required: "Full name is required",
                  minLength: { value: 2, message: "Full name must be at least 2 characters" },
                })}
              />

              <TextField
                label="Email"
                type="email"
                autoComplete="email"
                error={Boolean(errors.email)}
                helperText={errors.email?.message}
                {...register("email", {
                  required: "Email is required",
                  pattern: { value: EMAIL_PATTERN, message: "Enter a valid email address" },
                })}
              />

              <TextField
                label="Password"
                type="password"
                autoComplete="new-password"
                error={Boolean(errors.password)}
                helperText={errors.password?.message}
                {...register("password", {
                  required: "Password is required",
                  minLength: { value: 8, message: "Password must be at least 8 characters" },
                })}
              />

              <TextField
                label="Confirm Password"
                type="password"
                autoComplete="new-password"
                error={Boolean(errors.confirmPassword)}
                helperText={errors.confirmPassword?.message}
                {...register("confirmPassword", {
                  required: "Please confirm your password",
                  validate: (value) => value === password || "Passwords do not match",
                })}
              />

              <Controller
                name="role"
                control={control}
                rules={{ required: "Role is required" }}
                render={({ field }) => (
                  <FormControl error={Boolean(errors.role)}>
                    <InputLabel id="role-label">Role</InputLabel>
                    <Select labelId="role-label" label="Role" {...field}>
                      <MenuItem value="ROLE_USER">User</MenuItem>
                      <MenuItem value="ROLE_ADMIN">Admin</MenuItem>
                    </Select>
                    {errors.role && <FormHelperText>{errors.role.message}</FormHelperText>}
                  </FormControl>
                )}
              />

              <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
                {isSubmitting ? <CircularProgress size={24} color="inherit" /> : "Register"}
              </Button>

              <Typography variant="body2" align="center">
                Already have an account?{" "}
                <Link component={RouterLink} to="/login">
                  Sign in
                </Link>
              </Typography>
            </Stack>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
}
