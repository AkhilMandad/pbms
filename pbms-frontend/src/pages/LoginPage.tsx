import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Link,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import { useAuth } from "../context/AuthContext";
import BrandHeader from "../components/BrandHeader";

type LoginForm = { username: string; password: string };

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState<string | null>(null);
  const justRegistered = Boolean((location.state as { registered?: boolean } | null)?.registered);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ defaultValues: { username: "", password: "" } });

  const onSubmit = async (values: LoginForm) => {
    setServerError(null);
    try {
      await login(values.username, values.password);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      const status = axios.isAxiosError(error) ? error.response?.status : undefined;
      setServerError(
        status === 401
          ? "Incorrect username or password."
          : "Cannot reach the server. Is the backend running on port 8080?",
      );
    }
   };

  return (
    <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center", p: 2 }}>
      <Card sx={{ width: 420, maxWidth: "100%" }} elevation={3}>
        <CardContent sx={{ p: 4 }}>
          <BrandHeader />
          <Typography variant="h5" component="h1" sx={{ mb: 3 }}>
            Sign in
          </Typography>

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <Stack spacing={2.5}>
              {justRegistered && !serverError && (
                <Alert severity="success">Account created. Sign in to continue.</Alert>
              )}
              {serverError && <Alert severity="error">{serverError}</Alert>}

              <TextField
                label="Username"
                autoComplete="username"
                autoFocus
                error={Boolean(errors.username)}
                helperText={errors.username?.message}
                {...register("username", { required: "Username is required" })}
              />

              <TextField
                label="Password"
                type="password"
                autoComplete="current-password"
                error={Boolean(errors.password)}
                helperText={errors.password?.message}
                {...register("password", { required: "Password is required" })}
              />

              <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
                {isSubmitting ? <CircularProgress size={24} color="inherit" /> : "Sign in"}
              </Button>

              <Typography variant="body2" align="center">
                Don't have an account?{" "}
                <Link component={RouterLink} to="/register">
                  Register
                </Link>
              </Typography>
            </Stack>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
}
