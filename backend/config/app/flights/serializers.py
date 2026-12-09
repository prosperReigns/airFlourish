from rest_framework import serializers
from .models import Airport, FlightBooking


class FlightBookingSerializer(serializers.ModelSerializer):
    """Serialize a flight booking without allowing clients to change its owner booking."""

    class Meta:
        model = FlightBooking
        fields = [
            "id",
            "booking",
            "departure_city",
            "arrival_city",
            "departure_date",
            "return_date",
            "airline",
            "passengers",
        ]
        read_only_fields = ["booking"]


class AirportSearchSerializer(serializers.ModelSerializer):
    """Return a stable legacy label plus a richer human-readable display label."""

    label = serializers.SerializerMethodField()
    display_name = serializers.SerializerMethodField()
    value = serializers.CharField(source="code")

    class Meta:
        model = Airport
        fields = ["label", "display_name", "value", "city", "name", "country"]

    def get_label(self, obj):
        return f"{obj.city} - {obj.name}"

    def get_display_name(self, obj):
        return f"{obj.city}, {obj.country} — {obj.name} ({obj.code})"


class AirportSerializer(serializers.ModelSerializer):
    class Meta:
        model = Airport
        fields = ["id", "code", "city", "name", "country"]
