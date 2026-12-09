import { apiClient } from "@/lib/api/client";

export type Merchant = {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  phone_number: string | null;
  country: string;
  is_active: boolean;
  date_joined: string;
};

export type MerchantPayload = {
  email: string;
  first_name: string;
  last_name: string;
  phone_number?: string;
  country: string;
  password?: string;
  is_active?: boolean;
};

type Paginated<T> = { results: T[] };

export async function listMerchantsRequest(): Promise<Merchant[]> {
  const response = await apiClient.get<Paginated<Merchant> | Merchant[]>("users/admin/merchants/");
  return Array.isArray(response.data) ? response.data : response.data.results;
}

export async function createMerchantRequest(payload: MerchantPayload): Promise<Merchant> {
  const response = await apiClient.post<Merchant>("users/admin/merchants/", payload);
  return response.data;
}

export async function updateMerchantRequest(id: number, payload: Partial<MerchantPayload>): Promise<Merchant> {
  const response = await apiClient.patch<Merchant>(`users/admin/merchants/${id}/`, payload);
  return response.data;
}

export async function deactivateMerchantRequest(id: number): Promise<void> {
  await apiClient.delete(`users/admin/merchants/${id}/`);
}
