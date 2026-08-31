import client from "./client";

export type Drug = {
  id: string;
  name: string;
  genericName: string;
  brandName: string;
  category: string;
  dosage: string;
  formularyTier: "Tier 1" | "Tier 2" | "Tier 3" | "Tier 4";
  status: "Active" | "Inactive";
};

export type DrugInput = Omit<Drug, "id">;

export const drugsApi = {
  list: () => client.get<Drug[]>("/api/drugs").then((res) => res.data),
  get: (id: string) => client.get<Drug>(`/api/drugs/${id}`).then((res) => res.data),
  create: (drug: DrugInput) => client.post<Drug>("/api/drugs", drug).then((res) => res.data),
  update: (id: string, drug: DrugInput) =>
    client.put<Drug>(`/api/drugs/${id}`, drug).then((res) => res.data),
  remove: (id: string) => client.delete<void>(`/api/drugs/${id}`).then((res) => res.data),
};
