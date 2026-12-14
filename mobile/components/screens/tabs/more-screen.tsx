import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { PressableOpacity } from "@/components/ui/pressable-opacity";
import { useAuth } from "@/hooks/use-auth";

const links = [
  { label: "My Bookings", description: "View your trips and reservations", icon: "briefcase-outline" as const, route: "/(tabs)/bookings" },
  { label: "Payment Methods", description: "Review your payments", icon: "card-outline" as const, route: "/(tabs)/payments" },
  { label: "Visa Application", description: "Manage your travel documents", icon: "document-text-outline" as const, route: "/visa" },
  { label: "Profile Settings", description: "Update your personal information", icon: "person-outline" as const, route: "/profile" },
  { label: "Preferences", description: "Manage app preferences", icon: "settings-outline" as const, route: "/settings" },
];

export default function MoreScreen() {
  const user = useAuth((state) => state.user);
  const logout = useAuth((state) => state.logout);
  const handleLogout = async () => {
    await logout();
    router.replace("/(auth)/login");
  };
  return (
    <ScrollView className="flex-1 bg-[#F7F7F9]" contentContainerStyle={{ padding: 18, paddingTop: 56 }}>
      <Text className="text-2xl font-bold text-gray-900">More</Text>
      <Text className="mt-1 text-xs text-gray-500">Your account and travel activity.</Text>
      <View className="mt-5 flex-row items-center rounded-2xl bg-[#F3293D] p-4">
        <View className="h-12 w-12 items-center justify-center rounded-full bg-white/20">
          <Ionicons name="person" size={22} color="#fff" />
        </View>
        <View className="ml-3 flex-1">
          <Text className="text-sm font-bold text-white">{user?.first_name || "AirFlourish"} {user?.last_name || "Traveller"}</Text>
          <Text className="mt-1 text-[10px] text-white/80">{user?.email || ""}</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color="#fff" />
      </View>
      <View className="mt-5 overflow-hidden rounded-2xl bg-white">
        {links.map((item, index) => (
          <PressableOpacity key={item.label} onPress={() => router.push(item.route as never)} className={`flex-row items-center px-4 py-4 ${index ? "border-t border-gray-100" : ""}`}>
            <View className="h-10 w-10 items-center justify-center rounded-xl bg-[#FFF0F1]">
              <Ionicons name={item.icon} size={19} color="#F3293D" />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-xs font-semibold text-gray-800">{item.label}</Text>
              <Text className="mt-1 text-[10px] text-gray-400">{item.description}</Text>
            </View>
            <Ionicons name="chevron-forward" size={17} color="#A6AAB3" />
          </PressableOpacity>
        ))}
      </View>
      <PressableOpacity onPress={handleLogout} className="mt-5 flex-row items-center justify-center rounded-xl border border-red-100 bg-white py-4">
        <Ionicons name="log-out-outline" size={18} color="#F3293D" />
        <Text className="ml-2 text-xs font-bold text-[#F3293D]">Log out</Text>
      </PressableOpacity>
    </ScrollView>
  );
}
