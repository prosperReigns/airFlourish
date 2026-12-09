import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { PressableOpacity } from "@/components/ui/pressable-opacity";

const BRAND = "#FF3347";

const actions = [
  { label: "Flights", icon: "airplane-outline" as const, route: "/flights/search" as const },
  { label: "Hotels", icon: "bed-outline" as const, route: "/hotels/search" as const },
  { label: "Transport", icon: "car-outline" as const, route: "/transport" as const },
  { label: "Visa", icon: "document-text-outline" as const, route: "/visa" as const },
];

export default function HomeScreen() {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#F8FAFC" }} contentContainerStyle={{ padding: 20, paddingBottom: 36 }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 22 }}>
        <View>
          <Text style={{ color: "#64748B", fontSize: 13 }}>Welcome to</Text>
          <Text style={{ color: "#0F172A", fontSize: 23, fontWeight: "900" }}>AirFlourish</Text>
        </View>
        <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: "#FFE4E6", alignItems: "center", justifyContent: "center" }}>
          <Ionicons name="notifications-outline" size={21} color={BRAND} />
        </View>
      </View>

      <View style={{ backgroundColor: BRAND, borderRadius: 24, padding: 22, marginBottom: 24, overflow: "hidden" }}>
        <Text style={{ color: "#FFFFFF", fontSize: 24, fontWeight: "900", lineHeight: 30 }}>Your journey begins here.</Text>
        <Text style={{ color: "#FFE4E6", fontSize: 13, marginTop: 7, marginBottom: 18 }}>Flights, stays and travel services — all in one place.</Text>
        <PressableOpacity onPress={() => router.push("/flights/search")} style={{ backgroundColor: "#FFFFFF", alignSelf: "flex-start", paddingHorizontal: 17, paddingVertical: 11, borderRadius: 12, flexDirection: "row", alignItems: "center" }}>
          <Text style={{ color: BRAND, fontWeight: "800", marginRight: 8 }}>Explore flights</Text>
          <Ionicons name="arrow-forward" color={BRAND} size={16} />
        </PressableOpacity>
        <Ionicons name="airplane" size={94} color="#FFFFFF" style={{ position: "absolute", right: 8, bottom: 0, opacity: 0.16, transform: [{ rotate: "-18deg" }] }} />
      </View>

      <Text style={{ color: "#0F172A", fontSize: 18, fontWeight: "900", marginBottom: 14 }}>Quick actions</Text>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 25 }}>
        {actions.map((action) => (
          <PressableOpacity key={action.label} onPress={() => router.push(action.route)} style={{ width: "23%", alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 16, paddingVertical: 15, borderWidth: 1, borderColor: "#F1F5F9" }}>
            <View style={{ width: 43, height: 43, borderRadius: 14, backgroundColor: "#FFF1F2", alignItems: "center", justifyContent: "center", marginBottom: 8 }}>
              <Ionicons name={action.icon} size={21} color={BRAND} />
            </View>
            <Text style={{ color: "#334155", fontSize: 11, fontWeight: "700" }}>{action.label}</Text>
          </PressableOpacity>
        ))}
      </View>

      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <Text style={{ color: "#0F172A", fontSize: 18, fontWeight: "900" }}>Manage your trips</Text>
        <PressableOpacity onPress={() => router.push("/bookings")}><Text style={{ color: BRAND, fontWeight: "700", fontSize: 12 }}>My bookings</Text></PressableOpacity>
      </View>
      <PressableOpacity onPress={() => router.push("/bookings")} style={{ backgroundColor: "#FFFFFF", padding: 17, borderRadius: 17, borderWidth: 1, borderColor: "#E2E8F0", flexDirection: "row", alignItems: "center" }}>
        <View style={{ width: 42, height: 42, borderRadius: 13, backgroundColor: "#FFF1F2", alignItems: "center", justifyContent: "center" }}>
          <Ionicons name="briefcase-outline" size={20} color={BRAND} />
        </View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={{ color: "#0F172A", fontWeight: "800" }}>Your bookings</Text>
          <Text style={{ color: "#64748B", fontSize: 12, marginTop: 3 }}>View upcoming and previous reservations.</Text>
        </View>
        <Ionicons name="chevron-forward" color="#94A3B8" size={19} />
      </PressableOpacity>
    </ScrollView>
  );
}
