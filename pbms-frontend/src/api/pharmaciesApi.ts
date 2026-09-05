import client from "./client";

export type Pharmacy = {
  id: string;
  name: string;
  npi: string;
  address: string;
  phone: string;
  status: "Active" | "Inactive";
};

export type PharmacyInput = Omit<Pharmacy, "id">;

export const pharmaciesApi = {
  list: () => client.get<Pharmacy[]>("/api/pharmacies").then((res) => res.data),
  get: (id: string) => client.get<Pharmacy>(`/api/pharmacies/${id}`).then((res) => res.data),
  create: (pharmacy: PharmacyInput) =>
    client.post<Pharmacy>("/api/pharmacies", pharmacy).then((res) => res.data),
  update: (id: string, pharmacy: PharmacyInput) =>
    client.put<Pharmacy>(`/api/pharmacies/${id}`, pharmacy).then((res) => res.data),
  remove: (id: string) => client.delete<void>(`/api/pharmacies/${id}`).then((res) => res.data),
};
