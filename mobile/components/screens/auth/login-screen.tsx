import { useRouter } from "expo-router";
import { ActivityIndicator, Text, View } from "react-native";
import { useState } from "react";

import Input from "@/components/ui/Input";
import { useLoginMutation } from "@/lib/hooks/auth/use-login-mutation";
import { useAuth } from "@/hooks/use-auth";
import { PressableOpacity } from "@/components/ui/pressable-opacity";

export function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const loginMutation = useLoginMutation();

  const handleLogin = async () => {
    try {
      await loginMutation.mutateAsync({ email, password });
      const userType = useAuth.getState().user?.user_type;
      router.replace(userType === "merchant" ? "/merchant" : (userType === "admin" || useAuth.getState().user?.is_superuser) ? "/admin" : "/(tabs)");
    } catch {
      // The mutation exposes its error state to the form.
    }
  };

  return (
    <View className="flex-1 bg-gray-50 justify-center items-center px-6 w-full">
      <View className="bg-white p-8 rounded-3xl shadow-lg">
        <Text className="text-3xl font-bold mb-2 text-center">Welcome Back</Text>
        <Text className="text-gray-500 text-center mb-8">Login to continue</Text>
        <Input placeholder="Email" value={email} onChangeText={setEmail} />
        <Input placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
        {loginMutation.isError ? <Text accessibilityRole="alert" className="text-red-600 mt-2">Unable to sign in. Check your email and password.</Text> : null}
        <PressableOpacity onPress={handleLogin} className="bg-red-500 p-4 rounded-2xl mt-4">
          {loginMutation.isPending ? <ActivityIndicator color="white" /> : <Text className="text-white text-center font-semibold w-full text-lg">Login</Text>}
        </PressableOpacity>
        <PressableOpacity onPress={() => router.push("/(auth)/register")} className="mt-6">
          <Text className="text-center text-gray-600">Don’t have an account? <Text className="text-red-500 font-semibold">Register</Text></Text>
        </PressableOpacity>
      </View>
    </View>
  );
}
