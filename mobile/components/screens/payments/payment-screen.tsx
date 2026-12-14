import { Ionicons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import { useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import { ActivityIndicator, Alert, Text, View } from "react-native";

import { createIdempotencyKey } from "@/lib/api/payments";
import { useBookingQuery } from "@/lib/hooks/bookings/use-booking-query";
import { useInitiateCardPaymentMutation } from "@/lib/hooks/payments/use-initiate-card-payment-mutation";
import { PressableOpacity } from "@/components/ui/pressable-opacity";

export function PaymentScreen() {
  const { bookingId } = useLocalSearchParams<{ bookingId?: string | string[] }>();
  const bookingIdValue = useMemo(() => (Array.isArray(bookingId) ? bookingId[0] : bookingId), [bookingId]);
  const { data: booking, isLoading } = useBookingQuery(bookingIdValue);
  const paymentMutation = useInitiateCardPaymentMutation();

  const handlePayment = async () => {
    if (!booking) return;
    const txRef = `PAY-${booking.reference_code}-${Date.now()}`;
    const currency = booking.currency ?? "NGN";
    const amount = booking.total_price;
    if (amount === null || amount === undefined) {
      Alert.alert("Payment Error", "Missing booking amount.");
      return;
    }
    try {
      const res = await paymentMutation.mutateAsync({
        bookingId: booking.id,
        amount,
        currency,
        txRef,
        idempotencyKey: createIdempotencyKey(),
      });
      const paymentLink = res.gateway?.link;
      if (!paymentLink) throw new Error("Payment link missing");
      await Linking.openURL(paymentLink);
    } catch {
      Alert.alert("Payment Error", "Failed to initialize payment. Please try again.");
    }
  };

  if (isLoading || !booking) {
    return <View className="flex-1 items-center justify-center bg-[#F7F7F9]"><ActivityIndicator color="#F3293D" size="large"/><Text className="mt-3 text-xs text-gray-500">Loading payment details…</Text></View>;
  }

  return (
    <View className="flex-1 bg-[#F7F7F9]">
      <View className="rounded-b-[26px] bg-[#F3293D] px-5 pb-7 pt-14">
        <View className="mb-4 flex-row items-center"><Ionicons name="card-outline" size={20} color="#fff"/><Text className="ml-2 text-base font-bold text-white">AirFlourish</Text></View>
        <Text className="text-2xl font-bold text-white">Payment</Text>
        <Text className="mt-1 text-xs text-white/80">Review your order and complete payment securely.</Text>
      </View>
      <View className="-mt-1 px-4 pt-5">
        <View className="rounded-2xl bg-white p-4 shadow-sm">
          <View className="mb-4 flex-row items-center justify-between"><Text className="text-base font-bold text-gray-900">Order summary</Text><Text className="rounded-full bg-[#FFF0F1] px-3 py-1 text-[10px] font-bold text-[#F3293D]">UNPAID</Text></View>
          <Text className="text-xs text-gray-500">Service</Text><Text className="mb-3 mt-1 text-sm font-semibold capitalize text-gray-900">{booking.service_type}</Text>
          <Text className="text-xs text-gray-500">Reference code</Text><Text className="mb-3 mt-1 text-xs font-semibold text-gray-800">{booking.reference_code}</Text>
          <View className="my-2 h-px bg-gray-100"/>
          <Text className="text-xs text-gray-500">Total amount</Text><Text className="mt-1 text-2xl font-extrabold text-[#F3293D]">{booking.currency ?? "NGN"} {booking.total_price ?? "0.00"}</Text>
        </View>
        <View className="mt-4 rounded-2xl bg-white p-4">
          <Text className="mb-3 text-sm font-bold text-gray-900">Payment method</Text>
          <View className="flex-row items-center rounded-xl border border-[#F3293D] bg-[#FFF7F8] p-3">
            <View className="h-9 w-9 items-center justify-center rounded-lg bg-white"><Ionicons name="card" size={19} color="#F3293D"/></View>
            <View className="ml-3 flex-1"><Text className="text-xs font-semibold text-gray-800">Card payment</Text><Text className="mt-1 text-[10px] text-gray-500">Securely processed by Flutterwave</Text></View>
            <Ionicons name="checkmark-circle" size={19} color="#F3293D"/>
          </View>
          <PressableOpacity className={`mt-5 flex-row items-center justify-center rounded-xl bg-[#F3293D] py-4 ${paymentMutation.isPending ? "opacity-50" : ""}`} onPress={handlePayment} disabled={paymentMutation.isPending}>
            <Ionicons name="lock-closed-outline" size={15} color="#fff"/><Text className="ml-2 text-sm font-bold text-white">{paymentMutation.isPending ? "Processing…" : "Pay securely"}</Text>
          </PressableOpacity>
        </View>
      </View>
    </View>
  );
}
