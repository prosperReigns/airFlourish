import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, Text, TextInput, View } from "react-native";
import { PressableOpacity } from "@/components/ui/pressable-opacity";
import { Merchant, createMerchantRequest, deactivateMerchantRequest, listMerchantsRequest, updateMerchantRequest } from "@/lib/api/merchants";

const BRAND = "#FF3347";
const fieldStyle = { borderWidth: 1, borderColor: "#E2E8F0", borderRadius: 10, padding: 12, marginTop: 6, marginBottom: 12, backgroundColor: "#FFFFFF" as const, color: "#171923" };

export default function MerchantsScreen() {
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("NG");
  const [password, setPassword] = useState("");
  const [editingMerchant, setEditingMerchant] = useState<Merchant | null>(null);

  const loadMerchants = useCallback(async () => {
    setLoading(true);
    try {
      setMerchants(await listMerchantsRequest());
      setNotice("");
    } catch {
      setNotice("Unable to load merchants. Check your administrator access and API connection.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadMerchants(); }, [loadMerchants]);

  const createMerchant = async () => {
    if (!email.trim() || !firstName.trim() || !lastName.trim() || (!editingMerchant && password.length < 10) || (password && password.length < 10) || country.trim().length !== 2) {
      setNotice("Enter a valid email, first and last name, 2-letter country code and a password of at least 10 characters.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        email: email.trim(), first_name: firstName.trim(), last_name: lastName.trim(),
        phone_number: phone.trim() || undefined, country: country.trim().toUpperCase(),
        ...(password ? { password } : {}),
      };
      if (editingMerchant) {
        await updateMerchantRequest(editingMerchant.id, payload);
        setNotice("Merchant account updated.");
      } else {
        await createMerchantRequest({ ...payload, password });
        setNotice("Merchant account created.");
      }
      setEditingMerchant(null);
      setEmail(""); setFirstName(""); setLastName(""); setPhone(""); setPassword("");
      await loadMerchants();
    } catch {
      setNotice("Merchant could not be created. Check the details and try again.");
    } finally {
      setSaving(false);
    }
  };

  const deactivate = async (merchant: Merchant) => {
    if (!merchant.is_active) return;
    try {
      await deactivateMerchantRequest(merchant.id);
      setNotice(`${merchant.email} has been deactivated.`);
      await loadMerchants();
    } catch {
      setNotice("Unable to deactivate this merchant.");
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#F6F7FB" }} contentContainerStyle={{ padding: 22, paddingBottom: 50 }}>
      <Text style={{ color: "#64748B", fontSize: 13 }}>Administration / People</Text>
      <Text style={{ color: "#171923", fontSize: 27, fontWeight: "900", marginTop: 5 }}>Merchant management</Text>
      <Text style={{ color: "#64748B", marginTop: 7 }}>Create merchant accounts and control their access to the platform.</Text>
      {notice ? <Text accessibilityRole="alert" style={{ color: "#9F1239", backgroundColor: "#FFF1F2", padding: 12, borderRadius: 10, marginTop: 16 }}>{notice}</Text> : null}

      <View style={{ backgroundColor: "#FFFFFF", padding: 18, borderRadius: 16, borderWidth: 1, borderColor: "#E8EAF0", marginTop: 22 }}>
        <Text style={{ color: "#171923", fontSize: 17, fontWeight: "800" }}>{editingMerchant ? "Edit merchant" : "Add a merchant"}</Text>
        <Text style={{ color: "#64748B", fontSize: 12, marginTop: 4, marginBottom: 14 }}>{editingMerchant ? "Update the merchant profile. Leave password blank to keep the current password." : "Merchant accounts are created with restricted merchant access."}</Text>
        <Text style={{ color: "#475569", fontSize: 12, fontWeight: "700" }}>Email address</Text>
        <TextInput value={email} onChangeText={setEmail} editable={!editingMerchant} autoCapitalize="none" keyboardType="email-address" placeholder="merchant@company.com" style={fieldStyle} />
        <View style={{ flexDirection: "row", gap: 10 }}>
          <View style={{ flex: 1 }}><Text style={{ color: "#475569", fontSize: 12, fontWeight: "700" }}>First name</Text><TextInput value={firstName} onChangeText={setFirstName} style={fieldStyle} /></View>
          <View style={{ flex: 1 }}><Text style={{ color: "#475569", fontSize: 12, fontWeight: "700" }}>Last name</Text><TextInput value={lastName} onChangeText={setLastName} style={fieldStyle} /></View>
        </View>
        <Text style={{ color: "#475569", fontSize: 12, fontWeight: "700" }}>Phone number</Text>
        <TextInput value={phone} onChangeText={setPhone} keyboardType="phone-pad" style={fieldStyle} />
        <Text style={{ color: "#475569", fontSize: 12, fontWeight: "700" }}>Country code (ISO 3166-1 alpha-2)</Text>
        <TextInput value={country} onChangeText={setCountry} autoCapitalize="characters" maxLength={2} style={fieldStyle} />
        <Text style={{ color: "#475569", fontSize: 12, fontWeight: "700" }}>{editingMerchant ? "New password (optional)" : "Temporary password (minimum 10 characters)"}</Text>
        <TextInput value={password} onChangeText={setPassword} secureTextEntry style={fieldStyle} />
        <PressableOpacity disabled={saving} onPress={createMerchant} style={{ backgroundColor: BRAND, borderRadius: 11, padding: 14, alignItems: "center", opacity: saving ? 0.6 : 1 }}>
          {saving ? <ActivityIndicator color="#FFFFFF" /> : <Text style={{ color: "#FFFFFF", fontWeight: "800" }}>{editingMerchant ? "Save changes" : "Create merchant"}</Text>}
        </PressableOpacity>
        {editingMerchant ? <PressableOpacity onPress={() => { setEditingMerchant(null); setEmail(""); setFirstName(""); setLastName(""); setPhone(""); setPassword(""); }} style={{ padding: 12, alignItems: "center" }}><Text style={{ color: "#64748B", fontWeight: "700" }}>Cancel editing</Text></PressableOpacity> : null}
      </View>

      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 28, marginBottom: 12 }}>
        <Text style={{ color: "#171923", fontSize: 18, fontWeight: "900" }}>Merchant accounts</Text>
        <PressableOpacity onPress={() => void loadMerchants()}><Ionicons name="refresh" color={BRAND} size={21} /></PressableOpacity>
      </View>
      {loading ? <ActivityIndicator color={BRAND} /> : merchants.length === 0 ? <Text style={{ color: "#64748B", backgroundColor: "#FFFFFF", padding: 18, borderRadius: 12 }}>No merchant accounts found.</Text> : merchants.map((merchant) => (
        <View key={merchant.id} style={{ backgroundColor: "#FFFFFF", padding: 15, borderRadius: 13, borderWidth: 1, borderColor: "#E8EAF0", marginBottom: 10 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text style={{ color: "#171923", fontWeight: "800", flex: 1 }}>{merchant.first_name} {merchant.last_name}</Text>
            <Text style={{ color: merchant.is_active ? "#15803D" : "#B91C1C", fontSize: 11, fontWeight: "800" }}>{merchant.is_active ? "ACTIVE" : "INACTIVE"}</Text>
          </View>
          <Text style={{ color: "#64748B", fontSize: 12, marginTop: 4 }}>{merchant.email}</Text>
          <Text style={{ color: "#64748B", fontSize: 12, marginTop: 3 }}>{merchant.phone_number || "No phone number"} · {merchant.country}</Text>
          <View style={{ flexDirection: "row", gap: 8, marginTop: 12 }}>
            <PressableOpacity onPress={() => { setEditingMerchant(merchant); setEmail(merchant.email); setFirstName(merchant.first_name); setLastName(merchant.last_name); setPhone(merchant.phone_number || ""); setCountry(merchant.country); setPassword(""); }} style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, backgroundColor: "#F1F5F9" }}><Text style={{ color: "#334155", fontSize: 12, fontWeight: "800" }}>Edit</Text></PressableOpacity>
            {merchant.is_active ? <PressableOpacity onPress={() => void deactivate(merchant)} style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, backgroundColor: "#FFF1F2" }}><Text style={{ color: "#BE123C", fontSize: 12, fontWeight: "800" }}>Deactivate</Text></PressableOpacity> : null}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}
