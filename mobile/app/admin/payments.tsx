import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import { apiClient } from "@/lib/api/client";
import AdminResourceList from "@/components/admin/admin-resource-list";
import { PressableOpacity } from "@/components/ui/pressable-opacity";

export default function AdminPaymentsScreen() {
  const [reference, setReference] = useState("");
  const [message, setMessage] = useState("");
  const [verifying, setVerifying] = useState(false);

  const verifyPayment = async () => {
    if (!reference.trim()) {
      setMessage("Enter the payment transaction reference.");
      return;
    }
    setVerifying(true);
    try {
      const response = await apiClient.post("payments/payments/verify-universal/", { tx_ref: reference.trim() });
      setMessage(response.data?.message || "Verification request completed.");
    } catch {
      setMessage("Payment verification failed. Check the reference and provider response.");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={{ backgroundColor: "#FFFFFF", padding: 18, borderBottomWidth: 1, borderColor: "#E8EAF0" }}>
        <Text style={{ color: "#171923", fontSize: 16, fontWeight: "900" }}>Manual payment verification</Text>
        <Text style={{ color: "#64748B", fontSize: 12, marginTop: 4 }}>Verify a Flutterwave transaction using its existing transaction reference.</Text>
        <TextInput value={reference} onChangeText={setReference} placeholder="Transaction reference" autoCapitalize="none" style={{ borderWidth: 1, borderColor: "#E2E8F0", borderRadius: 10, padding: 12, marginTop: 12 }} />
        <PressableOpacity disabled={verifying} onPress={() => void verifyPayment()} style={{ backgroundColor: "#FF3347", borderRadius: 10, padding: 12, alignItems: "center", marginTop: 10, opacity: verifying ? 0.6 : 1 }}>
          <Text style={{ color: "#FFFFFF", fontWeight: "800" }}>{verifying ? "Verifying..." : "Verify payment"}</Text>
        </PressableOpacity>
        {message ? <Text accessibilityRole="alert" style={{ color: "#475569", marginTop: 9, fontSize: 12 }}>{message}</Text> : null}
      </View>
      <AdminResourceList title="Payments" description="Payment records returned by the shared backend." endpoint="payments/payments/" emptyMessage="No payment records found." />
    </View>
  );
}
