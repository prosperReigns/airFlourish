import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, Text, TextInput, View } from "react-native";

import { PressableOpacity } from "@/components/ui/pressable-opacity";
import { searchAirportsRequest, type AirportOption } from "@/lib/api/airports";

function AirportPicker({
  label,
  placeholder,
  selected,
  onSelect,
}: {
  label: string;
  placeholder: string;
  selected: AirportOption | null;
  onSelect: (airport: AirportOption | null) => void;
}) {
  const [query, setQuery] = useState(selected?.label ?? "");
  const [results, setResults] = useState<AirportOption[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selected?.label && query === selected.label) return;
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const matches = await searchAirportsRequest(query.trim());
        if (active) setResults(matches);
      } catch {
        if (active) setResults([]);
      } finally {
        if (active) setLoading(false);
      }
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, selected?.label]);

  return (
    <View className="mb-3">
      <Text className="mb-2 text-xs font-semibold text-gray-500">{label}</Text>
      <View className="flex-row items-center rounded-xl border border-gray-200 bg-white px-3">
        <Ionicons name="location-outline" size={18} color="#F3293D" />
        <TextInput
          value={query}
          onChangeText={(value) => {
            setQuery(value);
            onSelect(null);
          }}
          placeholder={placeholder}
          placeholderTextColor="#A0A4AE"
          className="flex-1 px-3 py-3 text-sm text-gray-900"
          autoCorrect={false}
        />
        {selected ? <Ionicons name="checkmark-circle" size={19} color="#239B64" /> : null}
      </View>
      {(loading || results.length > 0) && !selected ? (
        <View className="mt-1 overflow-hidden rounded-xl border border-gray-100 bg-white">
          {loading ? (
            <Text className="px-3 py-3 text-xs text-gray-400">Searching airports…</Text>
          ) : (
            results.slice(0, 6).map((airport) => (
              <PressableOpacity
                key={airport.value}
                onPress={() => {
                  setQuery(airport.label);
                  setResults([]);
                  onSelect(airport);
                }}
                className="border-b border-gray-100 px-3 py-3"
              >
                <Text className="text-sm font-semibold text-gray-800">{airport.city} ({airport.value})</Text>
                <Text className="mt-1 text-xs text-gray-500">{airport.name} · {airport.country}</Text>
              </PressableOpacity>
            ))
          )}
        </View>
      ) : null}
    </View>
  );
}

export default function TabFlightsScreen() {
  const router = useRouter();
  const [tripType, setTripType] = useState<"one-way" | "round-trip">("round-trip");
  const [origin, setOrigin] = useState<AirportOption | null>(null);
  const [destination, setDestination] = useState<AirportOption | null>(null);
  const [departureDate, setDepartureDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [passengers, setPassengers] = useState(1);
  const [error, setError] = useState("");

  const handleSearch = () => {
    if (!origin || !destination) {
      setError("Choose both departure and arrival airports from the suggestions.");
      return;
    }
    if (!departureDate.trim()) {
      setError("Enter your departure date.");
      return;
    }
    setError("");
    router.push({
      pathname: "/flights/results",
      params: {
        origin: origin.value,
        destination: destination.value,
        departureDate,
        returnDate: tripType === "round-trip" ? returnDate : "",
        originLabel: origin.label,
        destinationLabel: destination.label,
        passengers: String(passengers),
      },
    });
  };

  return (
    <ScrollView className="flex-1 bg-[#F7F7F9]" contentContainerStyle={{ paddingBottom: 30 }}>
      <View className="rounded-b-[28px] bg-[#F3293D] px-5 pb-7 pt-14">
        <View className="mb-5 flex-row items-center justify-between">
          <View className="flex-row items-center">
            <Ionicons name="airplane" size={20} color="#fff" />
            <Text className="ml-2 text-base font-bold text-white">AirFlourish</Text>
          </View>
          <Ionicons name="notifications-outline" size={21} color="#fff" />
        </View>
        <Text className="text-2xl font-bold text-white">Search Flights</Text>
        <Text className="mt-1 text-xs text-white/80">Where would you like to go?</Text>
        <View className="mt-5 flex-row rounded-full bg-black/10 p-1">
          {(["one-way", "round-trip"] as const).map((type) => (
            <PressableOpacity
              key={type}
              onPress={() => setTripType(type)}
              className={`flex-1 items-center rounded-full py-2 ${tripType === type ? "bg-white" : ""}`}
            >
              <Text className={`text-xs font-semibold ${tripType === type ? "text-[#F3293D]" : "text-white"}`}>
                {type === "one-way" ? "One Way" : "Round Trip"}
              </Text>
            </PressableOpacity>
          ))}
        </View>
      </View>

      <View className="-mt-1 px-4 pt-5">
        <View className="rounded-2xl bg-white p-4 shadow-sm">
          <AirportPicker label="FROM" placeholder="Search city or airport" selected={origin} onSelect={setOrigin} />
          <View className="my-1 h-px bg-gray-100" />
          <AirportPicker label="TO" placeholder="Where to?" selected={destination} onSelect={setDestination} />

          <View className="mt-2 flex-row gap-3">
            <View className="flex-1">
              <Text className="mb-2 text-xs font-semibold text-gray-500">DEPARTURE</Text>
              <TextInput
                value={departureDate}
                onChangeText={setDepartureDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#A0A4AE"
                className="rounded-xl border border-gray-200 bg-white px-3 py-3 text-xs"
              />
            </View>
            {tripType === "round-trip" ? (
              <View className="flex-1">
                <Text className="mb-2 text-xs font-semibold text-gray-500">RETURN</Text>
                <TextInput
                  value={returnDate}
                  onChangeText={setReturnDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#A0A4AE"
                  className="rounded-xl border border-gray-200 bg-white px-3 py-3 text-xs"
                />
              </View>
            ) : null}
          </View>

          <View className="mt-4 flex-row items-center justify-between">
            <View>
              <Text className="text-xs font-semibold text-gray-700">Passengers</Text>
              <Text className="mt-1 text-[10px] text-gray-400">Adults</Text>
            </View>
            <View className="flex-row items-center">
              <PressableOpacity onPress={() => setPassengers(Math.max(1, passengers - 1))} className="h-8 w-8 items-center justify-center rounded-full border border-gray-200">
                <Ionicons name="remove" size={16} color="#555" />
              </PressableOpacity>
              <Text className="mx-4 text-sm font-bold text-gray-800">{passengers}</Text>
              <PressableOpacity onPress={() => setPassengers(Math.min(9, passengers + 1))} className="h-8 w-8 items-center justify-center rounded-full border border-gray-200">
                <Ionicons name="add" size={16} color="#555" />
              </PressableOpacity>
            </View>
          </View>
          {error ? <Text className="mt-3 text-xs text-red-500">{error}</Text> : null}
          <PressableOpacity onPress={handleSearch} className="mt-5 flex-row items-center justify-center rounded-xl bg-[#F3293D] py-4">
            <Ionicons name="search" size={16} color="#fff" />
            <Text className="ml-2 text-sm font-bold text-white">Search Flights</Text>
          </PressableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}
