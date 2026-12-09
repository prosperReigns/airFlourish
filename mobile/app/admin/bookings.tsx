import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { apiClient } from "@/lib/api/client";
import { Merchant, listMerchantsRequest } from "@/lib/api/merchants";
import { PressableOpacity } from "@/components/ui/pressable-opacity";

type BookingRow = {
  id: number;
  reference_code: string;
  service_type: string;
  status: string;
  total_price: string | null;
  currency: string;
  merchant: number | null;
  merchant_email: string | null;
};

function rowsFrom(data: unknown): BookingRow[] {
  if (Array.isArray(data)) return data as BookingRow[];
  if (data && typeof data === "object" && Array.isArray((data as { results?: unknown }).results)) {
    return (data as { results: BookingRow[] }).results;
  }
  return [];
}

export default function AdminBookingsScreen() {
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [loading, setLoading] = useState(true);
  const [openBooking, setOpenBooking] = useState<number | null>(null);
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [bookingResponse, merchantRows] = await Promise.all([
        apiClient.get("bookings/bookings/"),
        listMerchantsRequest(),
      ]);
      setBookings(rowsFrom(bookingResponse.data));
      setMerchants(merchantRows.filter((merchant) => merchant.is_active));
    } catch {
      setNotice("Unable to load bookings or merchants. Check administrator permissions.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const assign = async (booking: BookingRow, merchantId: number | null) => {
    try {
      await apiClient.patch(`bookings/bookings/${booking.id}/`, { merchant: merchantId });
      setNotice(merchantId === null ? "Merchant assignment removed." : "Merchant assigned successfully.");
      setOpenBooking(null);
      await load();
    } catch {
      setNotice("Assignment could not be saved. Confirm the booking and merchant are valid.");
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#F6F7FB" }} contentContainerStyle={{ padding: 22, paddingBottom: 48 }}>
      <Text style={{ color: "#64748B", fontSize: 13 }}>Administration / Operations</Text>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 5 }}>
        <Text style={{ color: "#171923", fontSize: 27, fontWeight: "900" }}>Bookings</Text>
        <PressableOpacity onPress={() => void load()} style={{ padding: 10, borderRadius: 10, backgroundColor: "#FFFFFF" }}><Ionicons name="refresh" size={20} color="#FF3347" /></PressableOpacity>
      </View>
      <Text style={{ color: "#64748B", marginTop: 7, marginBottom: 16 }}>Review customer bookings and assign active merchants to fulfil each booking.</Text>
      {notice ? <Text accessibilityRole="alert" style={{ color: "#9F1239", backgroundColor: "#FFF1F2", padding: 12, borderRadius: 10, marginBottom: 12 }}>{notice}</Text> : null}
      {loading ? <ActivityIndicator color="#FF3347" style={{ marginTop: 24 }} /> : bookings.length === 0 ? <Text style={{ color: "#64748B", backgroundColor: "#FFFFFF", padding: 18, borderRadius: 12 }}>No bookings found.</Text> : bookings.map((booking) => (
        <View key={booking.id} style={{ backgroundColor: "#FFFFFF", padding: 16, borderRadius: 14, borderWidth: 1, borderColor: "#E8EAF0", marginBottom: 11 }}>
          <Text style={{ color: "#171923", fontWeight: "900", fontSize: 15 }}>{booking.reference_code}</Text>
          <Text style={{ color: "#64748B", fontSize: 12, marginTop: 5 }}>{booking.service_type.replaceAll("_", " ")} · {booking.status}</Text>
          <Text style={{ color: "#334155", fontSize: 13, marginTop: 7 }}>{booking.total_price ? `${booking.currency} ${booking.total_price}` : "Price not available"}</Text>
          <View style={{ backgroundColor: "#F8FAFC", borderRadius: 9, padding: 11, marginTop: 11 }}>
            <Text style={{ color: "#64748B", fontSize: 11, fontWeight: "700" }}>ASSIGNED MERCHANT</Text>
            <Text style={{ color: "#171923", fontWeight: "700", marginTop: 4 }}>{booking.merchant_email || "Not assigned"}</Text>
          </View>
          <PressableOpacity onPress={() => setOpenBooking(openBooking === booking.id ? null : booking.id)} style={{ backgroundColor: "#FFF1F2", borderRadius: 9, padding: 11, marginTop: 11, alignItems: "center" }}>
            <Text style={{ color: "#BE123C", fontWeight: "800" }}>{openBooking === booking.id ? "Close merchant list" : booking.merchant ? "Change merchant" : "Assign merchant"}</Text>
          </PressableOpacity>
          {openBooking === booking.id ? (
            <View style={{ marginTop: 10 }}>
              <PressableOpacity onPress={() => void assign(booking, null)} style={{ padding: 11, borderBottomWidth: 1, borderColor: "#F1F5F9" }}><Text style={{ color: "#B91C1C", fontWeight: "700" }}>Unassign merchant</Text></PressableOpacity>
              {merchants.map((merchant) => (
                <PressableOpacity key={merchant.id} onPress={() => void assign(booking, merchant.id)} style={{ padding: 11, borderBottomWidth: 1, borderColor: "#F1F5F9" }}>
                  <Text style={{ color: "#171923", fontWeight: "700" }}>{merchant.first_name} {merchant.last_name}</Text>
                  <Text style={{ color: "#64748B", fontSize: 12, marginTop: 3 }}>{merchant.email}</Text>
                </PressableOpacity>
              ))}
              {merchants.length === 0 ? <Text style={{ color: "#64748B", padding: 11 }}>Create and activate a merchant before assigning this booking.</Text> : null}
            </View>
          ) : null}
        </View>
      ))}
    </ScrollView>
  );
}
