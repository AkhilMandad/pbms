import client from "./client";

export type AppUser = {
  id: string;
  username: string;
  fullName: string;
  email: string;
  role: string;
};

export const usersApi = {
  list: () => client.get<AppUser[]>("/api/users").then((res) => res.data),
};
