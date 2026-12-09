import { Stack, useRouter } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { useAuth } from "@/hooks/use-auth";

export default function AdminLayout() {
  const router = useRouter();
  const { user, token, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!token) router.replace("/(auth)/login");
    else if (user?.user_type !== "admin" && !user?.is_superuser) router.replace("/(tabs)");
  }, [loading, token, user?.user_type, user?.is_superuser, router]);

  if (loading || !token || user?.user_type !== "admin" && !user?.is_superuser) {
    return <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}><ActivityIndicator color="#FF3347" /></View>;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
