import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, ScrollView, Text, TextInput, View } from "react-native";

import { PressableOpacity } from "@/components/ui/pressable-opacity";
import { useCreateVisaApplicationMutation } from "@/lib/hooks/visa/use-create-visa-application-mutation";

export default function VisaApplicationScreen() {
  const router = useRouter();
  const mutation = useCreateVisaApplicationMutation();
  const [country, setCountry] = useState("");
  const [visaType, setVisaType] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [visaFee, setVisaFee] = useState("");

  const applyVisa = async () => {
    if (!country.trim() || !visaType.trim()) {
      Alert.alert("Missing details", "Enter your destination country and visa type.");
      return;
    }
    if (appointmentDate && !/^\d{4}-\d{2}-\d{2}$/.test(appointmentDate)) {
      Alert.alert("Invalid date", "Use YYYY-MM-DD for the appointment date.");
      return;
    }
    try {
      await mutation.mutateAsync({
        destinationCountry: country.trim(),
        visaType: visaType.trim(),
        appointmentDate,
        visaFee: Number(visaFee) || 0,
      });
      Alert.alert("Application started", "Your visa application has been created.");
      router.push("/(tabs)/bookings");
    } catch {
      Alert.alert("Unable to apply", "Please review your details and try again.");
    }
  };

  return (
    <ScrollView className="flex-1 bg-[#F7F7F9]" contentContainerStyle={{ paddingBottom: 30 }}>
      <View className="rounded-b-[26px] bg-[#F3293D] px-5 pb-7 pt-14">
        <View className="mb-4 flex-row items-center">
          <Ionicons name="document-text-outline" size={20} color="#fff" />
          <Text className="ml-2 text-base font-bold text-white">AirFlourish</Text>
        </View>
        <Text className="text-2xl font-bold text-white">Visa Application</Text>
        <Text className="mt-1 text-xs text-white/80">Let us help you prepare for your next destination.</Text>
      </View>
      <View className="-mt-1 px-4 pt-5">
        <View className="rounded-2xl bg-white p-4 shadow-sm">
          <Text className="mb-4 text-base font-bold text-gray-900">Travel information</Text>
          <Text className="mb-2 text-xs font-semibold text-gray-600">Destination country</Text>
          <TextInput placeholder="Enter destination country" value={country} onChangeText={setCountry} className="mb-4 rounded-xl border border-gray-200 px-3 py-3 text-sm" />
          <Text className="mb-2 text-xs font-semibold text-gray-600">Visa type</Text>
          <TextInput placeholder="e.g. Tourist Visa" value={visaType} onChangeText={setVisaType} className="mb-4 rounded-xl border border-gray-200 px-3 py-3 text-sm" />
          <Text className="mb-2 text-xs font-semibold text-gray-600">Appointment date (optional)</Text>
          <TextInput placeholder="YYYY-MM-DD" value={appointmentDate} onChangeText={setAppointmentDate} className="mb-4 rounded-xl border border-gray-200 px-3 py-3 text-sm" />
          <Text className="mb-2 text-xs font-semibold text-gray-600">Estimated visa fee (NGN)</Text>
          <TextInput placeholder="Enter amount" value={visaFee} onChangeText={setVisaFee} keyboardType="numeric" className="mb-4 rounded-xl border border-gray-200 px-3 py-3 text-sm" />
          <View className="mb-4 flex-row items-start rounded-xl bg-[#FFF4F5] p-3">
            <Ionicons name="information-circle-outline" size={17} color="#F3293D" />
            <Text className="ml-2 flex-1 text-[10px] leading-4 text-gray-600">Required documents and application progress will be available after your application is created.</Text>
          </View>
          <PressableOpacity className="flex-row items-center justify-center rounded-xl bg-[#F3293D] py-4" onPress={applyVisa} disabled={mutation.isPending}>
            <Ionicons name="send-outline" size={16} color="#fff" />
            <Text className="ml-2 text-sm font-bold text-white">{mutation.isPending ? "Submitting…" : "Start Application"}</Text>
          </PressableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}
