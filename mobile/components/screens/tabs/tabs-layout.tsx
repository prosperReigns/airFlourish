import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

export function TabsLayoutScreen() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#F3293D",
        tabBarInactiveTintColor: "#969BA5",
        tabBarStyle: {
          height: 68,
          paddingTop: 7,
          paddingBottom: 9,
          borderTopColor: "#ECEEF2",
          backgroundColor: "#FFFFFF",
          elevation: 8,
        },
        tabBarLabelStyle: { fontSize: 10, fontWeight: "600" },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Home", tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" size={size} color={color} /> }} />
      <Tabs.Screen name="flights" options={{ title: "Flights", tabBarIcon: ({ color, size }) => <Ionicons name="airplane-outline" size={size} color={color} /> }} />
      <Tabs.Screen name="hotels" options={{ title: "Hotels", tabBarIcon: ({ color, size }) => <Ionicons name="bed-outline" size={size} color={color} /> }} />
      <Tabs.Screen name="transport" options={{ title: "Transport", tabBarIcon: ({ color, size }) => <Ionicons name="car-outline" size={size} color={color} /> }} />
      <Tabs.Screen name="more" options={{ title: "More", tabBarIcon: ({ color, size }) => <Ionicons name="menu-outline" size={size} color={color} /> }} />
      <Tabs.Screen name="bookings" options={{ href: null }} />
      <Tabs.Screen name="payments" options={{ href: null }} />
      <Tabs.Screen name="profile" options={{ href: null }} />
      <Tabs.Screen name="settings" options={{ href: null }} />
    </Tabs>
  );
}
