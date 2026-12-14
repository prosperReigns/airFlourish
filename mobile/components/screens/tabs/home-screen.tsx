import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { PressableOpacity } from "@/components/ui/pressable-opacity";
import { useAuth } from "@/hooks/use-auth";

const actions = [
  { label: "Flights", icon: "airplane-outline" as const, route: "/flights", tone: "#F3293D" },
  { label: "Hotels", icon: "bed-outline" as const, route: "/hotels", tone: "#7B61D1" },
  { label: "Transport", icon: "car-outline" as const, route: "/transport", tone: "#E69B32" },
  { label: "Visa", icon: "document-text-outline" as const, route: "/visa", tone: "#319B72" },
];

export default function HomeScreen() {
  const user = useAuth((state) => state.user);
  const firstName = user?.first_name || "there";

  return (
    <ScrollView className="flex-1 bg-[#F7F7F9]" contentContainerStyle={{ paddingBottom: 28 }}>
      <View className="rounded-b-[28px] bg-[#F3293D] px-5 pb-7 pt-14">
        <View className="mb-6 flex-row items-center justify-between">
          <View className="flex-row items-center">
            <Ionicons name="airplane" size={20} color="#fff" />
            <Text className="ml-2 text-base font-bold text-white">AirFlourish</Text>
          </View>
          <PressableOpacity onPress={() => router.push("/more")} className="h-9 w-9 items-center justify-center rounded-full bg-white/15">
            <Ionicons name="person-outline" size={18} color="#fff" />
          </PressableOpacity>
        </View>
        <Text className="text-sm text-white/80">Hello, {firstName}!</Text>
        <Text className="mt-1 text-2xl font-bold text-white">Where to next?</Text>
        <Text className="mt-1 text-xs text-white/80">Your journey begins here.</Text>
        <PressableOpacity onPress={() => router.push("/flights")} className="mt-5 flex-row items-center rounded-xl bg-white px-4 py-4">
          <Ionicons name="search" size={18} color="#F3293D" />
          <Text className="ml-3 flex-1 text-xs text-gray-400">Search flights, hotels…</Text>
          <Ionicons name="arrow-forward-circle" size={22} color="#F3293D" />
        </PressableOpacity>
      </View>

      <View className="px-4 pt-6">
        <View className="mb-3 flex-row items-center justify-between">
          <Text className="text-base font-bold text-gray-900">Quick actions</Text>
          <Text className="text-[10px] font-semibold text-[#F3293D]">EXPLORE SERVICES</Text>
        </View>
        <View className="flex-row flex-wrap justify-between">
          {actions.map((action) => (
            <PressableOpacity
              key={action.label}
              onPress={() => router.push(action.route as never)}
              className="mb-3 w-[48%] rounded-2xl bg-white p-4 shadow-sm"
            >
              <View style={{ backgroundColor: action.tone + "16" }} className="mb-3 h-10 w-10 items-center justify-center rounded-xl">
                <Ionicons name={action.icon} size={21} color={action.tone} />
              </View>
              <Text className="text-sm font-bold text-gray-800">{action.label}</Text>
              <Text className="mt-1 text-[10px] text-gray-400">
                {action.label === "Flights" ? "Find your next flight" :
                  action.label === "Hotels" ? "Stay somewhere lovely" :
                  action.label === "Transport" ? "Move with ease" : "Travel documentation"}
              </Text>
            </PressableOpacity>
          ))}
        </View>

        <View className="mb-3 mt-3 flex-row items-center justify-between">
          <Text className="text-base font-bold text-gray-900">Popular destinations</Text>
          <PressableOpacity onPress={() => router.push("/flights")}>
            <Text className="text-xs font-semibold text-[#F3293D]">See all</Text>
          </PressableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-4 px-4">
          {[
            { city: "Paris", country: "France", caption: "The city of lights", icon: "business-outline" as const },
            { city: "Dubai", country: "UAE", caption: "A world of possibilities", icon: "sunny-outline" as const },
            { city: "London", country: "United Kingdom", caption: "Tradition meets modern", icon: "time-outline" as const },
          ].map((place) => (
            <PressableOpacity key={place.city} onPress={() => router.push("/flights")} className="mr-3 w-44 overflow-hidden rounded-2xl bg-white shadow-sm">
              <View className="h-24 items-center justify-center bg-[#FFE5E8]">
                <Ionicons name={place.icon} size={38} color="#F3293D" />
              </View>
              <View className="p-3">
                <Text className="text-sm font-bold text-gray-900">{place.city}</Text>
                <Text className="mt-1 text-[10px] text-gray-500">{place.country}</Text>
                <Text className="mt-2 text-[9px] text-[#F3293D]">{place.caption}</Text>
              </View>
            </PressableOpacity>
          ))}
        </ScrollView>
      </View>
    </ScrollView>
  );
}
