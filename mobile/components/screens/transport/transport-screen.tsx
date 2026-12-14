import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { FlatList, Text, View } from "react-native";

import { PressableOpacity } from "@/components/ui/pressable-opacity";
import { useTransportOptionsQuery } from "@/lib/hooks/transport/use-transport-options-query";

export default function TransportScreen() {
  const router = useRouter();
  const { data: transports = [], isLoading } = useTransportOptionsQuery();

  return (
    <View className="flex-1 bg-[#F7F7F9]">
      <View className="rounded-b-[26px] bg-[#F3293D] px-5 pb-7 pt-14">
        <View className="mb-4 flex-row items-center"><Ionicons name="car-outline" size={20} color="#fff"/><Text className="ml-2 text-base font-bold text-white">AirFlourish</Text></View>
        <Text className="text-2xl font-bold text-white">Transport</Text>
        <Text className="mt-1 text-xs text-white/80">Book a ride or rent a vehicle for your trip.</Text>
      </View>
      <View className="-mt-1 flex-1 px-4 pt-5">
        <Text className="mb-3 text-base font-bold text-gray-900">Available services</Text>
        <FlatList
          data={transports}
          keyExtractor={(item) => item.id.toString()}
          ListEmptyComponent={<View className="rounded-2xl bg-white p-5"><Text className="text-center text-xs text-gray-500">{isLoading ? "Loading transport options…" : "No transport options are available right now."}</Text></View>}
          renderItem={({ item }) => (
            <PressableOpacity className="mb-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm" onPress={() => router.push(`/transport/book/${item.id}`)}>
              <View className="flex-row items-center">
                <View className="h-10 w-10 items-center justify-center rounded-xl bg-[#FFF0F1]"><Ionicons name="car-sport-outline" size={21} color="#F3293D"/></View>
                <View className="ml-3 flex-1"><Text className="text-sm font-bold text-gray-900">{item.transport_name}</Text><Text className="mt-1 text-[10px] text-gray-500">{item.pickup_location} → {item.dropoff_location}</Text></View>
                <Ionicons name="chevron-forward" size={17} color="#9CA3AF"/>
              </View>
            </PressableOpacity>
          )}
        />
      </View>
    </View>
  );
}
