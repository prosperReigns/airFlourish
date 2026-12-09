import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "expo-router";
import { ScrollView, Switch, Text, View } from "react-native";
import { PressableOpacity } from "@/components/ui/pressable-opacity";

export default function SettingsScreen() {
  const router = useRouter();
  const logout = useAuth((state) => state.logout);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  return (
    <ScrollView className="flex-1 bg-white p-6">
      <Text className="text-2xl font-bold mb-6">Settings</Text>

      {/* Account & Security */}
      <PressableOpacity
        className="py-4 border-b border-gray-200"
        onPress={() => router.push("/(tabs)/profile")}
      >
        <Text className="text-lg">Account & Security</Text>
      </PressableOpacity>

      {/* Payment Methods */}
      <PressableOpacity
        className="py-4 border-b border-gray-200"
        onPress={() => router.push("/(tabs)/payments")}
      >
        <Text className="text-lg">Payment Methods</Text>
      </PressableOpacity>

      {/* Logout */}
      <PressableOpacity
        className="py-4 border-b border-gray-200 mt-6"
        onPress={async () => {
          if (isLoggingOut) return;
          setIsLoggingOut(true);
          try {
            await logout();
            router.replace("/(auth)/login");
          } finally {
            setIsLoggingOut(false);
          }
        }}
      >
        <Text className="text-lg text-red-500">{isLoggingOut ? "Signing out..." : "Logout"}</Text>
      </PressableOpacity>
    </ScrollView>
  );
}