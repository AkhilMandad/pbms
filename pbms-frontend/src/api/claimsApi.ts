import client from "./client";

export type ClaimStatus = "PENDING" | "APPROVED" | "REJECTED";

export type ClaimInput = {
  claimId: string;
  memberId: string;
  memberName: string;
  pharmacyId: string;
  drugName: string;
  prescriptionNumber: string;
  quantity: number;
  daysSupply: number;
  prescriptionDate: string;
  claimAmount: number;
};

export type Claim = ClaimInput & {
  id: string;
  status: ClaimStatus;
  reasons: string[];
  submittedAt: string;
};

export const claimsApi = {
  list: () => client.get<Claim[]>("/api/claims").then((res) => res.data),
  submit: (claim: ClaimInput) => client.post<Claim>("/api/claims", claim).then((res) => res.data),
};
