import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Text, TextInput, View } from "react-native";

import { useLoginMutation } from "@/lib/hooks/auth/use-login-mutation";
import { PressableOpacity } from "@/components/ui/pressable-opacity";

export function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const loginMutation = useLoginMutation();

  const handleLogin = async () => {
    try {
      await loginMutation.mutateAsync({ email: email.trim(), password });
      router.replace("/(tabs)");
    } catch {
      Alert.alert("Unable to sign in", "Check your email and password, then try again.");
    }
  };

  return (
    <View className="flex-1 bg-[#F3293D]">
      <View className="items-center px-6 pb-8 pt-16">
        <View className="mb-4 h-16 w-16 items-center justify-center rounded-full border-2 border-white/70 bg-white/15">
          <Ionicons name="airplane" size={30} color="#fff" />
        </View>
        <Text className="text-2xl font-extrabold text-white">AirFlourish</Text>
        <Text className="mt-2 text-xs text-white/85">Your Journey Begins Here</Text>
      </View>
      <ScrollView className="flex-1 rounded-t-[28px] bg-white" contentContainerStyle={{ padding: 24, paddingBottom: 40 }}>
        <Text className="text-2xl font-bold text-gray-900">Welcome Back</Text>
        <Text className="mb-7 mt-1 text-xs text-gray-500">Sign in to continue your journey.</Text>
        <Text className="mb-2 text-xs font-semibold text-gray-600">Email Address</Text>
        <View className="mb-4 flex-row items-center rounded-xl border border-gray-200 px-3">
          <Ionicons name="mail-outline" size={17} color="#9CA3AF" />
          <TextInput value={email} onChangeText={setEmail} placeholder="Enter your email" keyboardType="email-address" autoCapitalize="none" className="flex-1 px-3 py-3 text-sm" />
        </View>
        <Text className="mb-2 text-xs font-semibold text-gray-600">Password</Text>
        <View className="flex-row items-center rounded-xl border border-gray-200 px-3">
          <Ionicons name="lock-closed-outline" size={17} color="#9CA3AF" />
          <TextInput value={password} onChangeText={setPassword} placeholder="Enter your password" secureTextEntry className="flex-1 px-3 py-3 text-sm" />
        </View>
        <PressableOpacity className="mt-3 self-end">
          <Text className="text-xs font-semibold text-[#F3293D]">Forgot Password?</Text>
        </PressableOpacity>
        <PressableOpacity onPress={handleLogin} disabled={loginMutation.isPending} className="mt-6 items-center rounded-xl bg-[#F3293D] py-4">
          {loginMutation.isPending ? <ActivityIndicator color="#fff" /> : <Text className="text-sm font-bold text-white">Login</Text>}
        </PressableOpacity>
        <Text className="mt-6 text-center text-xs text-gray-500">
          Don’t have an account?{" "}
          <Text onPress={() => router.push("/(auth)/register")} className="font-bold text-[#F3293D]">Register</Text>
        </Text>
      </ScrollView>
    </View>
  );
}
