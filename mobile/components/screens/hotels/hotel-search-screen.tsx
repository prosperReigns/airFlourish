import { Ionicons } from "@expo/vector-icons";
import { PressableOpacity } from "@/components/ui/pressable-opacity";
import { useHotelsQuery } from "@/lib/hooks/hotels/use-hotels-query";
import { useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, Text, TextInput, View } from "react-native";

export default function HotelSearchScreen() {
  const [city, setCity] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const router = useRouter();
  const hotelsQuery = useHotelsQuery({ city, checkIn, checkOut });

  return (
    <View className="flex-1 bg-[#F7F7F9]">
      <View className="rounded-b-[26px] bg-[#F3293D] px-5 pb-6 pt-14">
        <View className="mb-4 flex-row items-center">
          <Ionicons name="bed-outline" size={20} color="#fff" />
          <Text className="ml-2 text-base font-bold text-white">AirFlourish</Text>
        </View>
        <Text className="text-2xl font-bold text-white">Search Hotels</Text>
        <Text className="mt-1 text-xs text-white/80">Find a comfortable place to stay.</Text>
      </View>
      <View className="-mt-1 px-4 pt-4">
        <View className="rounded-2xl bg-white p-4 shadow-sm">
          <Text className="mb-2 text-xs font-semibold text-gray-600">DESTINATION CITY</Text>
          <TextInput placeholder="Where are you staying?" value={city} onChangeText={setCity} className="mb-3 rounded-xl border border-gray-200 px-3 py-3 text-sm" />
          <View className="flex-row gap-3">
            <View className="flex-1">
              <Text className="mb-2 text-xs font-semibold text-gray-600">CHECK IN</Text>
              <TextInput placeholder="YYYY-MM-DD" value={checkIn} onChangeText={setCheckIn} className="rounded-xl border border-gray-200 px-3 py-3 text-xs" />
            </View>
            <View className="flex-1">
              <Text className="mb-2 text-xs font-semibold text-gray-600">CHECK OUT</Text>
              <TextInput placeholder="YYYY-MM-DD" value={checkOut} onChangeText={setCheckOut} className="rounded-xl border border-gray-200 px-3 py-3 text-xs" />
            </View>
          </View>
          <PressableOpacity className="mt-4 flex-row items-center justify-center rounded-xl bg-[#F3293D] py-3" onPress={() => void hotelsQuery.refetch()}>
            <Ionicons name="search" size={16} color="#fff" />
            <Text className="ml-2 text-sm font-bold text-white">Search Hotels</Text>
          </PressableOpacity>
        </View>
      </View>
      <View className="flex-1 px-4 pt-5">
        <Text className="mb-3 text-base font-bold text-gray-900">Available stays</Text>
        <FlatList
          data={hotelsQuery.data ?? []}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ paddingBottom: 22 }}
          ListEmptyComponent={<View className="rounded-2xl bg-white p-5"><Text className="text-center text-xs text-gray-500">{hotelsQuery.isFetching ? "Searching hotels…" : "Enter your destination and dates to check hotel availability."}</Text></View>}
          renderItem={({ item }) => (
            <PressableOpacity
              className="mb-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
              onPress={() => router.push({ pathname: "/hotels/book/[id]", params: { id: item.id.toString(), checkIn, checkOut, guests: "1" } })}
            >
              <View className="flex-row items-center justify-between">
                <View className="h-10 w-10 items-center justify-center rounded-xl bg-[#FFF0F1]">
                  <Ionicons name="bed-outline" size={20} color="#F3293D" />
                </View>
                <Text className="text-[10px] font-semibold text-green-600">{item.available_rooms ?? 0} rooms available</Text>
              </View>
              <Text className="mt-3 text-sm font-bold text-gray-900">{item.hotel_name}</Text>
              <Text className="mt-1 text-xs text-gray-500">{item.city}</Text>
              <View className="mt-3 flex-row items-center justify-between">
                <Text className="text-xs text-gray-500">{item.currency ?? "NGN"} {item.price_per_night ?? "—"} / night</Text>
                <Text className="text-xs font-bold text-[#F3293D]">View stay</Text>
              </View>
            </PressableOpacity>
          )}
        />
      </View>
    </View>
  );
}
