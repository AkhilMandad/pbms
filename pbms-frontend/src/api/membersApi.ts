import client from "./client";

export type Member = {
  id: string;
  name: string;
  dateOfBirth: string;
  gender: "Male" | "Female" | "Other";
  plan: string;
  status: "Active" | "Inactive";
};

export type MemberInput = Omit<Member, "id">;

export const membersApi = {
  list: () => client.get<Member[]>("/api/members").then((res) => res.data),
  get: (id: string) => client.get<Member>(`/api/members/${id}`).then((res) => res.data),
  create: (member: MemberInput) =>
    client.post<Member>("/api/members", member).then((res) => res.data),
  update: (id: string, member: MemberInput) =>
    client.put<Member>(`/api/members/${id}`, member).then((res) => res.data),
  remove: (id: string) => client.delete<void>(`/api/members/${id}`).then((res) => res.data),
};
