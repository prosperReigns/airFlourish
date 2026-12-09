import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { PressableOpacity } from "@/components/ui/pressable-opacity";

const links = [
  { title: "My Bookings", description: "View current and previous reservations.", icon: "calendar-outline" as const, route: "/bookings" as const },
  { title: "Payments", description: "Review your payment methods and history.", icon: "card-outline" as const, route: "/payments" as const },
  { title: "Visa Application", description: "Manage visa applications and documents.", icon: "document-text-outline" as const, route: "/visa" as const },
  { title: "Profile", description: "Manage your personal details.", icon: "person-outline" as const, route: "/profile" as const },
  { title: "Settings", description: "Manage app preferences.", icon: "settings-outline" as const, route: "/settings" as const },
];

export default function MoreScreen() {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#F8FAFC" }} contentContainerStyle={{ padding: 20 }}>
      <Text style={{ color: "#171923", fontSize: 23, fontWeight: "900" }}>More</Text>
      <Text style={{ color: "#64748B", marginTop: 5, marginBottom: 18 }}>Account and travel management</Text>
      {links.map((item) => (
        <PressableOpacity key={item.title} onPress={() => router.push(item.route)} style={{ backgroundColor: "#FFFFFF", borderRadius: 15, borderWidth: 1, borderColor: "#E8EAF0", padding: 16, flexDirection: "row", alignItems: "center", marginBottom: 10 }}>
          <View style={{ width: 42, height: 42, borderRadius: 13, backgroundColor: "#FFF1F2", alignItems: "center", justifyContent: "center" }}>
            <Ionicons name={item.icon} size={20} color="#FF3347" />
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={{ color: "#171923", fontWeight: "800" }}>{item.title}</Text>
            <Text style={{ color: "#64748B", fontSize: 12, marginTop: 3 }}>{item.description}</Text>
          </View>
          <Ionicons name="chevron-forward" color="#94A3B8" size={18} />
        </PressableOpacity>
      ))}
    </ScrollView>
  );
}
