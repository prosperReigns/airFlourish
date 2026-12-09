import { Slot, usePathname, useRouter } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, ScrollView, Text, View, useWindowDimensions } from "react-native";

import { PressableOpacity } from "@/components/ui/pressable-opacity";
import { useAuth } from "@/hooks/use-auth";

const links = [
  { label: "Overview", href: "/admin", icon: "◫" },
  { label: "Bookings", href: "/admin/bookings", icon: "▦" },
  { label: "Merchants", href: "/admin/merchants", icon: "♧" },
  { label: "Payments", href: "/admin/payments", icon: "₦" },
  { label: "Transactions", href: "/admin/transactions", icon: "⇄" },
  { label: "Hotels", href: "/admin/hotels", icon: "⌂" },
  { label: "Transport", href: "/admin/transport", icon: "↗" },
  { label: "Visa services", href: "/admin/visas", icon: "▤" },
] as const;

export default function AdminLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const { user, token, loading } = useAuth();
  const desktop = width >= 960;
  const isOverview = pathname === "/admin" || pathname === "/admin/";

  useEffect(() => {
    if (loading) return;
    if (!token) router.replace("/(auth)/login");
    else if (user?.user_type !== "admin" && !user?.is_superuser) router.replace("/(tabs)");
  }, [loading, token, user?.user_type, user?.is_superuser, router]);

  if (loading || !token || (user?.user_type !== "admin" && !user?.is_superuser)) {
    return <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}><ActivityIndicator color="#FF3347" /></View>;
  }

  // The overview owns its own full dashboard navigation and layout.
  if (isOverview) return <Slot />;

  return (
    <View style={{ flex: 1, flexDirection: desktop ? "row" : "column", backgroundColor: "#F6F7FB" }}>
      {desktop ? (
        <View style={{ width: 248, backgroundColor: "#171923", paddingHorizontal: 18, paddingTop: 30 }}>
          <Text style={{ color: "#FFFFFF", fontSize: 22, fontWeight: "900" }}>AirFlourish</Text>
          <Text style={{ color: "#A0A4B8", fontSize: 10, fontWeight: "800", letterSpacing: 1.2, marginTop: 5 }}>COMPANY WORKSPACE</Text>
          <View style={{ height: 1, backgroundColor: "#343746", marginVertical: 22 }} />
          {links.map((item) => {
            const active = pathname === item.href;
            return (
              <PressableOpacity key={item.href} onPress={() => router.push(item.href)} style={{ flexDirection: "row", alignItems: "center", padding: 12, borderRadius: 10, marginBottom: 5, backgroundColor: active ? "#303342" : "transparent" }}>
                <Text style={{ color: active ? "#FFFFFF" : "#A0A4B8", width: 25, fontSize: 16 }}>{item.icon}</Text>
                <Text style={{ color: active ? "#FFFFFF" : "#C4C7D4", fontWeight: active ? "800" : "600" }}>{item.label}</Text>
              </PressableOpacity>
            );
          })}
        </View>
      ) : (
        <View style={{ backgroundColor: "#171923", paddingTop: 12, paddingBottom: 8 }}>
          <Text style={{ color: "#FFFFFF", fontSize: 18, fontWeight: "900", paddingHorizontal: 16, paddingBottom: 8 }}>AirFlourish · Admin</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 10 }}>
            {links.map((item) => {
              const active = pathname === item.href;
              return (
                <PressableOpacity key={item.href} onPress={() => router.push(item.href)} style={{ paddingHorizontal: 13, paddingVertical: 9, borderRadius: 9, marginRight: 5, backgroundColor: active ? "#303342" : "transparent" }}>
                  <Text style={{ color: active ? "#FFFFFF" : "#C4C7D4", fontSize: 12, fontWeight: "700" }}>{item.label}</Text>
                </PressableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Slot />
      </View>
    </View>
  );
}
