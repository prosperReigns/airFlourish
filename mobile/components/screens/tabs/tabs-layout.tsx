import { Ionicons } from "@expo/vector-icons";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { DrawerActions } from "@react-navigation/native";
import { Tabs, useRouter } from "expo-router";
import { Text, View } from "react-native";

import { useLogoutMutation } from "@/lib/hooks/auth/use-logout-mutation";
import { PressableOpacity } from "@/components/ui/pressable-opacity";

const Drawer = createDrawerNavigator();

function CustomDrawerContent() {
  const router = useRouter();
  const logoutMutation = useLogoutMutation();

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    router.replace("/(auth)/login");
  };

  return (
    <View style={{ flex: 1, paddingTop: 60, paddingHorizontal: 20 }}>
      <Text style={{ fontSize: 20, fontWeight: "900", color: "#171923" }}>AirFlourish</Text>
      <Text style={{ color: "#64748B", marginTop: 4 }}>Your travel workspace</Text>
      <PressableOpacity style={{ marginTop: 32, paddingVertical: 12 }} onPress={() => router.push("/bookings")}><Text style={{ color: "#334155" }}>My Bookings</Text></PressableOpacity>
      <PressableOpacity style={{ paddingVertical: 12 }} onPress={() => router.push("/payments")}><Text style={{ color: "#334155" }}>Payment Methods</Text></PressableOpacity>
      <PressableOpacity style={{ paddingVertical: 12 }} onPress={() => router.push("/profile")}><Text style={{ color: "#334155" }}>Profile</Text></PressableOpacity>
      <PressableOpacity style={{ paddingVertical: 12 }} onPress={() => router.push("/settings")}><Text style={{ color: "#334155" }}>Settings</Text></PressableOpacity>
      <PressableOpacity style={{ paddingVertical: 12 }} onPress={handleLogout}><Text style={{ color: "#DC2626", fontWeight: "700" }}>Logout</Text></PressableOpacity>
    </View>
  );
}

function BottomTabs() {
  return (
    <Tabs
      screenOptions={({ route, navigation }) => ({
        headerShown: true,
        headerTitle: "AirFlourish",
        headerTitleStyle: { color: "#171923", fontWeight: "800" },
        headerLeft: () => (
          <PressableOpacity style={{ marginLeft: 16, padding: 4 }} onPress={() => navigation.getParent()?.dispatch(DrawerActions.openDrawer())}>
            <Ionicons name="menu" size={24} color="#171923" />
          </PressableOpacity>
        ),
        tabBarActiveTintColor: "#FF3347",
        tabBarInactiveTintColor: "#94A3B8",
        tabBarLabelStyle: { fontSize: 10, fontWeight: "700" },
        tabBarIcon: ({ color, size }) => {
          const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
            index: "home-outline",
            flights: "airplane-outline",
            hotels: "bed-outline",
            transport: "car-outline",
            more: "grid-outline",
          };
          return <Ionicons name={icons[route.name] ?? "ellipse-outline"} size={size} color={color} />;
        },
      })}
    >
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="flights" options={{ title: "Flights" }} />
      <Tabs.Screen name="hotels" options={{ title: "Hotels" }} />
      <Tabs.Screen name="transport" options={{ title: "Transport" }} />
      <Tabs.Screen name="more" options={{ title: "More" }} />
      <Tabs.Screen name="bookings" options={{ href: null }} />
      <Tabs.Screen name="payments" options={{ href: null }} />
      <Tabs.Screen name="profile" options={{ href: null }} />
      <Tabs.Screen name="settings" options={{ href: null }} />
    </Tabs>
  );
}

export function TabsLayoutScreen() {
  return (
    <Drawer.Navigator
      screenOptions={{ headerShown: false }}
      drawerContent={() => <CustomDrawerContent />}
    >
      <Drawer.Screen name="Main" component={BottomTabs} />
    </Drawer.Navigator>
  );
}
