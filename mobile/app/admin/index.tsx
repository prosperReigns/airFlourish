import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { ScrollView, Text, View, useWindowDimensions } from "react-native";
import { useAuth } from "@/hooks/use-auth";
import { PressableOpacity } from "@/components/ui/pressable-opacity";

const BRAND = "#FF3347";
const modules = [
  { title: "Merchants", description: "Create, edit and deactivate merchant accounts.", icon: "people-outline" as const, route: "/admin/merchants" as const },
  { title: "Bookings", description: "Review customer bookings across travel services.", icon: "calendar-outline" as const, route: "/admin/bookings" as const },
  { title: "Payments", description: "Review payments and verify provider transactions.", icon: "card-outline" as const, route: "/admin/payments" as const },
  { title: "Transactions", description: "Review transaction references, amounts and statuses.", icon: "receipt-outline" as const, route: "/admin/transactions" as const },
  { title: "Hotel inventory", description: "Review hotel records managed by the platform.", icon: "bed-outline" as const, route: "/admin/hotels" as const },
  { title: "Transport", description: "Review transport trips and operational records.", icon: "car-outline" as const, route: "/admin/transport" as const },
  { title: "Visa services", description: "Review visa service types and availability.", icon: "document-text-outline" as const, route: "/admin/visas" as const },
];

export default function AdminDashboard() {
  const { width } = useWindowDimensions();
  const user = useAuth((state) => state.user);
  const wide = width >= 900;

  return (
    <View style={{ flex: 1, flexDirection: wide ? "row" : "column", backgroundColor: "#F6F7FB" }}>
      <View style={{ width: wide ? 250 : "100%", backgroundColor: "#171923", padding: 22, paddingTop: wide ? 34 : 18 }}>
        <Text style={{ color: "#FFFFFF", fontSize: 22, fontWeight: "900" }}>AirFlourish</Text>
        <Text style={{ color: "#A0A4B8", fontSize: 11, marginTop: 4 }}>ADMINISTRATION</Text>
        <View style={{ height: 1, backgroundColor: "#343746", marginVertical: 22 }} />
        <Text style={{ color: "#A0A4B8", fontSize: 11, fontWeight: "800", marginBottom: 12 }}>WORKSPACE</Text>
        <PressableOpacity onPress={() => router.replace("/admin")} style={{ backgroundColor: "#303342", borderRadius: 10, padding: 12, flexDirection: "row", alignItems: "center" }}>
          <Ionicons name="grid-outline" color="#FFFFFF" size={18} />
          <Text style={{ color: "#FFFFFF", marginLeft: 10, fontWeight: "700" }}>Overview</Text>
        </PressableOpacity>
        {modules.map((item) => (
          <PressableOpacity key={item.title} onPress={() => router.push(item.route)} style={{ padding: 12, flexDirection: "row", alignItems: "center" }}>
            <Ionicons name={item.icon} color="#C4C7D4" size={18} />
            <Text style={{ color: "#C4C7D4", marginLeft: 10 }}>{item.title}</Text>
          </PressableOpacity>
        ))}
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: wide ? 34 : 20, paddingBottom: 50 }}>
        <Text style={{ color: "#64748B", fontSize: 13 }}>Company workspace</Text>
        <Text style={{ color: "#171923", fontSize: 28, fontWeight: "900", marginTop: 4 }}>Overview</Text>
        <Text style={{ color: "#64748B", marginTop: 8 }}>Welcome{user?.first_name ? `, ${user.first_name}` : ""}. Manage AirFlourish operations from one place.</Text>

        <View style={{ backgroundColor: BRAND, borderRadius: 20, padding: 22, marginTop: 24 }}>
          <Text style={{ color: "#FFE4E6", fontSize: 12, fontWeight: "700" }}>PLATFORM OPERATIONS</Text>
          <Text style={{ color: "#FFFFFF", fontSize: 23, fontWeight: "900", marginTop: 8 }}>One workspace. Every service.</Text>
          <Text style={{ color: "#FFE4E6", marginTop: 7, lineHeight: 21 }}>Use the administration modules below to manage people, bookings and financial operations.</Text>
        </View>

        <Text style={{ color: "#171923", fontSize: 18, fontWeight: "900", marginTop: 28, marginBottom: 14 }}>Management modules</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 14 }}>
          {modules.map((item) => (
            <PressableOpacity key={item.title} onPress={() => router.push(item.route)} style={{ width: wide ? "48%" : "100%", minHeight: 145, backgroundColor: "#FFFFFF", borderRadius: 16, borderWidth: 1, borderColor: "#E8EAF0", padding: 18 }}>
              <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: "#FFF1F2", alignItems: "center", justifyContent: "center" }}>
                <Ionicons name={item.icon} color={BRAND} size={20} />
              </View>
              <Text style={{ color: "#171923", fontWeight: "800", fontSize: 16, marginTop: 12 }}>{item.title}</Text>
              <Text style={{ color: "#64748B", fontSize: 12, lineHeight: 18, marginTop: 5 }}>{item.description}</Text>
            </PressableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
