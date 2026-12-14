from rest_framework import serializers
from .models import Airport, Country, FlightBooking


class FlightBookingSerializer(serializers.ModelSerializer):
    class Meta:
        model = FlightBooking
        fields = [
            "id", "booking", "departure_city", "arrival_city",
            "departure_date", "return_date", "airline", "passengers",
        ]
        read_only_fields = ["booking"]


class AirportSearchSerializer(serializers.ModelSerializer):
    label = serializers.SerializerMethodField()
    value = serializers.CharField(source="code", read_only=True)
    country_code = serializers.CharField(source="country_ref_id", read_only=True, allow_null=True)

    class Meta:
        model = Airport
        fields = ["label", "value", "city", "name", "country", "country_code"]

    def get_label(self, obj):
        country = obj.country_ref.name if obj.country_ref_id else obj.country
        return f"{obj.city} — {obj.name}, {country} ({obj.code})"


class AirportSerializer(serializers.ModelSerializer):
    country_code = serializers.CharField(source="country_ref_id", read_only=True, allow_null=True)

    class Meta:
        model = Airport
        fields = [
            "id", "code", "city", "name", "country", "country_code",
            "airport_ident", "icao_code", "airport_type", "scheduled_service",
            "continent", "latitude_deg", "longitude_deg",
        ]


class CountrySerializer(serializers.ModelSerializer):
    class Meta:
        model = Country
        fields = ["code", "name", "continent"]
