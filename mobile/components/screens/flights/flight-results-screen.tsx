import { Ionicons } from "@expo/vector-icons";
import { PressableOpacity } from "@/components/ui/pressable-opacity";
import { useFlightsSearchQuery } from "@/lib/hooks/flights/use-flights-search-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ActivityIndicator, FlatList, Text, View } from "react-native";

export default function FlightResultsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    origin?: string;
    destination?: string;
    departureDate?: string;
    returnDate?: string;
    originLabel?: string;
    destinationLabel?: string;
  }>();

  const { data: flights = [], isLoading, isError } = useFlightsSearchQuery({
    origin: params.origin,
    destination: params.destination,
    departureDate: params.departureDate,
    returnDate: params.returnDate,
  });

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-[#F7F7F9]">
        <ActivityIndicator size="large" color="#F3293D" />
        <Text className="mt-3 text-xs text-gray-500">Finding flights for your journey…</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#F7F7F9]">
      <View className="bg-[#F3293D] px-5 pb-6 pt-14">
        <PressableOpacity onPress={() => router.back()} className="mb-4 flex-row items-center">
          <Ionicons name="arrow-back" size={18} color="#fff" />
          <Text className="ml-2 text-xs font-semibold text-white">Back to search</Text>
        </PressableOpacity>
        <Text className="text-xl font-bold text-white">Available Flights</Text>
        <Text className="mt-2 text-xs text-white/85">{params.origin || "Origin"}  →  {params.destination || "Destination"}</Text>
        <Text className="mt-1 text-[10px] text-white/75">{params.departureDate || ""}{params.returnDate ? " · Return " + params.returnDate : ""}</Text>
      </View>
      {isError ? (
        <View className="m-4 rounded-2xl bg-white p-5">
          <Text className="text-sm font-semibold text-gray-800">We couldn't load flights.</Text>
          <Text className="mt-2 text-xs text-gray-500">Please check your connection and try the search again.</Text>
        </View>
      ) : flights.length === 0 ? (
        <View className="m-4 items-center rounded-2xl bg-white p-7">
          <Ionicons name="airplane-outline" size={30} color="#F3293D" />
          <Text className="mt-3 text-sm font-bold text-gray-800">No flights found</Text>
          <Text className="mt-1 text-center text-xs text-gray-500">Try another date or a nearby airport.</Text>
        </View>
      ) : (
        <FlatList
          contentContainerStyle={{ padding: 16, paddingBottom: 28 }}
          data={flights}
          keyExtractor={(item, index) => item?.id ?? `${index}`}
          renderItem={({ item }) => {
            const segments = item?.itineraries?.[0]?.segments ?? [];
            const departure = segments[0]?.departure;
            const arrival = segments[segments.length - 1]?.arrival;
            return (
              <PressableOpacity
                onPress={() => router.push({ pathname: "/flights/details", params: { flight: JSON.stringify(item) } })}
                className="mb-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
              >
                <View className="flex-row items-center justify-between">
                  <Text className="text-xs font-semibold text-gray-500">{item?.validatingAirlineCodes?.[0] || segments[0]?.carrierCode || "Airline"}</Text>
                  <Text className="text-[10px] text-gray-400">{segments.length > 1 ? `${segments.length - 1} stop(s)` : "Direct"}</Text>
                </View>
                <View className="mt-3 flex-row items-center justify-between">
                  <View>
                    <Text className="text-xl font-bold text-gray-900">{departure?.iataCode || params.origin}</Text>
                    <Text className="mt-1 text-[10px] text-gray-500">{departure?.at?.slice(11, 16) || ""}</Text>
                  </View>
                  <View className="flex-1 items-center px-3">
                    <Ionicons name="airplane" size={17} color="#F3293D" />
                    <View className="mt-1 h-px w-full bg-gray-200" />
                  </View>
                  <View className="items-end">
                    <Text className="text-xl font-bold text-gray-900">{arrival?.iataCode || params.destination}</Text>
                    <Text className="mt-1 text-[10px] text-gray-500">{arrival?.at?.slice(11, 16) || ""}</Text>
                  </View>
                </View>
                <View className="mt-4 flex-row items-center justify-between border-t border-gray-100 pt-3">
                  <Text className="text-[10px] text-gray-500">{item?.itineraries?.[0]?.duration || "Flight details"}</Text>
                  <Text className="text-sm font-extrabold text-[#F3293D]">{item?.price?.currency || "NGN"} {item?.price?.total || "—"}</Text>
                </View>
              </PressableOpacity>
            );
          }}
        />
      )}
    </View>
  );
}
