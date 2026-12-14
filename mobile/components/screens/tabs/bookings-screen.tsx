import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, FlatList, Text, View } from "react-native";

import type { Booking } from "@/lib/api/bookings";
import { useBookingsQuery } from "@/lib/hooks/bookings/use-bookings-query";

export default function TabBookingsScreen() {
  const { data: bookings = [], isLoading, error } = useBookingsQuery();
  return (
    <View className="flex-1 bg-[#F7F7F9]">
      <View className="rounded-b-[26px] bg-[#F3293D] px-5 pb-7 pt-14">
        <View className="mb-4 flex-row items-center"><Ionicons name="briefcase-outline" size={20} color="#fff"/><Text className="ml-2 text-base font-bold text-white">AirFlourish</Text></View>
        <Text className="text-2xl font-bold text-white">My Bookings</Text>
        <Text className="mt-1 text-xs text-white/80">Keep track of your travel plans.</Text>
      </View>
      <View className="-mt-1 flex-1 px-4 pt-5">
        {isLoading ? <View className="flex-1 items-center justify-center"><ActivityIndicator color="#F3293D" size="large"/></View>
          : error ? <View className="rounded-2xl bg-white p-5"><Text className="text-center text-xs text-red-500">Failed to load bookings. Please try again.</Text></View>
          : bookings.length === 0 ? <View className="rounded-2xl bg-white p-5"><Text className="text-center text-xs text-gray-500">You have no bookings yet.</Text></View>
          : <FlatList data={bookings} keyExtractor={(item) => item.id.toString()} contentContainerStyle={{paddingBottom:24}} renderItem={({item}:{item:Booking})=>(
            <View className="mb-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
              <View className="flex-row items-center justify-between"><Text className="text-sm font-bold capitalize text-gray-900">{item.service_type.replace("_"," ")}</Text><Text className="rounded-full bg-[#FFF0F1] px-2 py-1 text-[9px] font-bold capitalize text-[#F3293D]">{item.status}</Text></View>
              <Text className="mt-2 text-[10px] text-gray-500">Reference: {item.reference_code}</Text>
              <Text className="mt-3 text-sm font-extrabold text-gray-900">{item.currency ?? "NGN"} {item.total_price ?? "0.00"}</Text>
            </View>
          )}/>}
      </View>
    </View>
  );
}
