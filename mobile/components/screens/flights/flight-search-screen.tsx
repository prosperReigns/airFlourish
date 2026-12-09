import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

import { PressableOpacity } from "@/components/ui/pressable-opacity";
import { AirportOption, searchAirportsRequest } from "@/lib/api/flights";

type AirportFieldProps = {
  label: string;
  placeholder: string;
  value: AirportOption | null;
  onSelect: (airport: AirportOption | null) => void;
};

function AirportField({ label, placeholder, value, onSelect }: AirportFieldProps) {
  const [query, setQuery] = useState(value?.city ?? "");
  const [results, setResults] = useState<AirportOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (value) setQuery(value.city);
  }, [value]);

  useEffect(() => {
    if (!focused || query.trim().length < 2 || value?.city === query) {
      setResults([]);
      return;
    }

    let active = true;
    const timeout = setTimeout(async () => {
      setLoading(true);
      try {
        const airports = await searchAirportsRequest(query);
        if (active) setResults(airports);
      } catch {
        if (active) setResults([]);
      } finally {
        if (active) setLoading(false);
      }
    }, 250);

    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, [focused, query, value]);

  return (
    <View style={{ zIndex: focused ? 5 : 1, marginBottom: 16 }}>
      <Text style={{ color: "#64748B", fontSize: 12, fontWeight: "700", marginBottom: 8 }}>{label}</Text>
      <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: "#F8FAFC", borderWidth: 1, borderColor: focused ? "#FF3347" : "#E2E8F0", borderRadius: 14, paddingHorizontal: 14 }}>
        <Ionicons name="location-outline" size={19} color="#FF3347" />
        <TextInput
          value={query}
          onChangeText={(text) => {
            setQuery(text);
            if (value) onSelect(null);
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 180)}
          placeholder={placeholder}
          autoCorrect={false}
          style={{ flex: 1, paddingVertical: 15, paddingHorizontal: 10, color: "#0F172A", fontSize: 15 }}
        />
        {loading ? <ActivityIndicator color="#FF3347" /> : null}
      </View>
      {focused && results.length > 0 ? (
        <View style={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0", borderWidth: 1, borderRadius: 12, marginTop: 6, overflow: "hidden" }}>
          <FlatList
            keyboardShouldPersistTaps="always"
            data={results}
            keyExtractor={(item) => item.value}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => {
                  onSelect(item);
                  setQuery(item.city);
                  setResults([]);
                  setFocused(false);
                  Keyboard.dismiss();
                }}
                style={{ padding: 13, borderBottomWidth: 1, borderBottomColor: "#F1F5F9" }}
              >
                <Text style={{ color: "#0F172A", fontWeight: "700" }}>{item.city}, {item.country}</Text>
                <Text style={{ color: "#64748B", fontSize: 12, marginTop: 3 }}>{item.name} · {item.value}</Text>
              </Pressable>
            )}
          />
        </View>
      ) : null}
    </View>
  );
}

export default function FlightSearchScreen() {
  const router = useRouter();
  const [origin, setOrigin] = useState<AirportOption | null>(null);
  const [destination, setDestination] = useState<AirportOption | null>(null);
  const [date, setDate] = useState("");

  const canSearch = Boolean(
    origin && destination && origin.value !== destination.value && date.trim(),
  );

  return (
    <View style={{ flex: 1, backgroundColor: "#F8FAFC", padding: 20 }}>
      <View style={{ backgroundColor: "#FF3347", borderRadius: 22, padding: 22, marginBottom: 22 }}>
        <Text style={{ color: "#FFFFFF", fontSize: 23, fontWeight: "800" }}>Find your next flight</Text>
        <Text style={{ color: "#FFE4E6", marginTop: 6 }}>Choose destinations by city or airport name.</Text>
      </View>

      <View style={{ backgroundColor: "#FFFFFF", padding: 18, borderRadius: 20, borderWidth: 1, borderColor: "#E2E8F0" }}>
        <AirportField label="FROM" placeholder="Where are you flying from?" value={origin} onSelect={setOrigin} />
        <AirportField label="TO" placeholder="Where would you like to go?" value={destination} onSelect={setDestination} />
        <Text style={{ color: "#64748B", fontSize: 12, fontWeight: "700", marginBottom: 8 }}>DEPARTURE DATE</Text>
        <TextInput
          value={date}
          onChangeText={setDate}
          placeholder="YYYY-MM-DD"
          autoCapitalize="none"
          style={{ backgroundColor: "#F8FAFC", borderWidth: 1, borderColor: "#E2E8F0", borderRadius: 14, padding: 15, marginBottom: 18, color: "#0F172A" }}
        />
        <PressableOpacity
          disabled={!canSearch}
          style={{ backgroundColor: canSearch ? "#FF3347" : "#FDA4AF", padding: 16, borderRadius: 14 }}
          onPress={() => {
            if (!origin || !destination || !date.trim()) return;
            router.push({
              pathname: "/flights/results",
              params: { origin: origin.value, destination: destination.value, departureDate: date.trim() },
            });
          }}
        >
          <Text style={{ color: "#FFFFFF", textAlign: "center", fontWeight: "800" }}>Search flights</Text>
        </PressableOpacity>
        <Text style={{ color: "#94A3B8", fontSize: 11, textAlign: "center", marginTop: 10 }}>
          Airport codes are selected automatically when you choose a result.
        </Text>
      </View>
    </View>
  );
}
