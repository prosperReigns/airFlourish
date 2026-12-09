import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { apiClient } from "@/lib/api/client";
import { PressableOpacity } from "@/components/ui/pressable-opacity";

type ResourceRow = Record<string, unknown>;

type Props = {
  title: string;
  description: string;
  endpoint: string;
  emptyMessage: string;
};

function normalizeRows(data: unknown): ResourceRow[] {
  if (Array.isArray(data)) return data as ResourceRow[];
  if (data && typeof data === "object") {
    const value = data as Record<string, unknown>;
    if (Array.isArray(value.results)) return value.results as ResourceRow[];
    if (Array.isArray(value.data)) return value.data as ResourceRow[];
  }
  return [];
}

function displayValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

export default function AdminResourceList({ title, description, endpoint, emptyMessage }: Props) {
  const [rows, setRows] = useState<ResourceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiClient.get(endpoint);
      setRows(normalizeRows(response.data));
      setError("");
    } catch {
      setError("This data could not be loaded. Confirm your role has permission to view this resource.");
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => { void load(); }, [load]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#F6F7FB" }} contentContainerStyle={{ padding: 22, paddingBottom: 48 }}>
      <Text style={{ color: "#64748B", fontSize: 13 }}>Administration / Operations</Text>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 5 }}>
        <Text style={{ color: "#171923", fontSize: 27, fontWeight: "900", flex: 1 }}>{title}</Text>
        <PressableOpacity onPress={() => void load()} style={{ padding: 10, borderRadius: 10, backgroundColor: "#FFFFFF" }}>
          <Ionicons name="refresh" size={20} color="#FF3347" />
        </PressableOpacity>
      </View>
      <Text style={{ color: "#64748B", marginTop: 7, marginBottom: 18 }}>{description}</Text>
      {error ? <Text accessibilityRole="alert" style={{ color: "#9F1239", backgroundColor: "#FFF1F2", padding: 13, borderRadius: 10 }}>{error}</Text> : null}
      {loading ? <ActivityIndicator color="#FF3347" style={{ marginTop: 24 }} /> : rows.length === 0 && !error ? (
        <Text style={{ color: "#64748B", backgroundColor: "#FFFFFF", padding: 18, borderRadius: 12 }}>{emptyMessage}</Text>
      ) : rows.map((row, index) => {
        const primary = row.reference_code || row.tx_ref || row.reference || row.name || row.hotel_name || row.id || `Record ${index + 1}`;
        const entries = Object.entries(row).filter(([key]) => !["raw_response", "provider_response", "meta", "flight_offer"].includes(key));
        return (
          <View key={String(row.id ?? row.reference_code ?? row.tx_ref ?? index)} style={{ backgroundColor: "#FFFFFF", padding: 16, borderRadius: 14, borderWidth: 1, borderColor: "#E8EAF0", marginBottom: 10 }}>
            <Text style={{ color: "#171923", fontWeight: "800", fontSize: 15 }}>{displayValue(primary)}</Text>
            {entries.slice(0, 7).map(([key, value]) => (
              <View key={key} style={{ flexDirection: "row", justifyContent: "space-between", gap: 12, paddingTop: 9 }}>
                <Text style={{ color: "#64748B", fontSize: 12, flex: 1 }}>{key.replaceAll("_", " ")}</Text>
                <Text selectable style={{ color: "#334155", fontSize: 12, fontWeight: "600", flex: 1, textAlign: "right" }}>{displayValue(value)}</Text>
              </View>
            ))}
          </View>
        );
      })}
    </ScrollView>
  );
}
