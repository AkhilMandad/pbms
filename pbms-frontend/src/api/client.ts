import axios from "axios";

import { API_BASE_URL } from "../config/env";

export const TOKEN_KEY = "pbms.token";
export const USER_KEY = "pbms.user";

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    const isExpired = error.response?.status === 401;
    const onLoginPage = window.location.pathname === "/login";

    if (isExpired && !onLoginPage) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

export default client;
