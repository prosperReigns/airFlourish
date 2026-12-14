import { apiClient } from "@/lib/api/client";

export type AirportOption = {
  label: string;
  value: string;
  city: string;
  name: string;
  country: string;
  country_code: string;
};

export async function searchAirportsRequest(query: string): Promise<AirportOption[]> {
  const response = await apiClient.get("airports/search/", { params: { q: query } });
  return Array.isArray(response.data) ? response.data : [];
}
