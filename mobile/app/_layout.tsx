import { Stack, useRouter, useSegments } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";

import { QueryProvider } from "@/components/providers/query-provider";
import { useAuth } from "@/hooks/use-auth";

function AppRouter() {
  const router = useRouter();
  const segments = useSegments();
  const { token, user, loading, restoreSession } = useAuth();

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === "(auth)";
    const isAuthenticated = Boolean(token);

    if (!isAuthenticated && !inAuthGroup) {
      router.replace("/(auth)/login");
    }

    if (isAuthenticated && inAuthGroup) {
      router.replace(user?.user_type === "merchant" ? "/merchant" : (user?.user_type === "admin" || user?.is_superuser) ? "/admin" : "/(tabs)");
    }
  }, [loading, router, segments, token, user?.user_type, user?.is_superuser]);

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
  return (
    <QueryProvider>
      <AppRouter />
    </QueryProvider>
  );
}
