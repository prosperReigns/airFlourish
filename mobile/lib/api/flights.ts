import { apiClient } from "@/lib/api/client";

export type AirportOption = {
  label: string;
  display_name: string;
  value: string;
  city: string;
  name: string;
  country: string;
};

export const searchAirportsRequest = async (query: string): Promise<AirportOption[]> => {
  const normalizedQuery = query.trim();
  if (normalizedQuery.length < 2) return [];

  const response = await apiClient.get<AirportOption[]>("airports/search/", {
    params: { q: normalizedQuery },
  });
  return response.data;
};

export const searchFlightsRequest = async (params: {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate?: string;
}) => {
  const response = await apiClient.get("bookings/flights/search/", {
    params: {
      origin: params.origin,
      destination: params.destination,
      departure_date: params.departureDate,
      return_date: params.returnDate,
    },
  });

  return response.data;
};

export const secureBookFlightRequest = async (payload: {
  flightOffer: any;
  passenger: { firstName: string; lastName: string; dob: string };
}) => {
  const departureSegment = payload.flightOffer.itineraries?.[0]?.segments?.[0];
  const arrivalSegment = payload.flightOffer.itineraries?.[0]?.segments?.slice(-1)[0];
  const returnSegment = payload.flightOffer.itineraries?.[1]?.segments?.slice(-1)[0];

  const response = await apiClient.post("flights/secure-book/", {
    flight_offer: payload.flightOffer,
    travelers: [
      {
        id: "1",
        dateOfBirth: payload.passenger.dob,
        name: {
          firstName: payload.passenger.firstName,
          lastName: payload.passenger.lastName,
        },
      },
    ],
    departure_city: departureSegment?.departure?.iataCode,
    arrival_city: arrivalSegment?.arrival?.iataCode,
    departure_date: departureSegment?.departure?.at?.split("T")[0],
    return_date: returnSegment?.arrival?.at
      ? returnSegment.arrival.at.split("T")[0]
      : null,
    airline: payload.flightOffer.validatingAirlineCodes?.[0],
    passengers: 1,
  });

  return response.data as { payment_link?: string };
};
