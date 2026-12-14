from django.contrib import admin
from .models import Airport, AirportFrequency, Country, FlightBooking


@admin.register(Country)
class CountryAdmin(admin.ModelAdmin):
    list_display = ("code", "name", "continent")
    search_fields = ("code", "name")
    ordering = ("name",)


@admin.register(Airport)
class AirportAdmin(admin.ModelAdmin):
    list_display = ("code", "city", "name", "country", "scheduled_service")
    list_filter = ("scheduled_service", "airport_type", "country_ref")
    search_fields = ("code", "city", "name", "country", "icao_code", "airport_ident")


@admin.register(AirportFrequency)
class AirportFrequencyAdmin(admin.ModelAdmin):
    list_display = ("airport", "frequency_type", "frequency_mhz", "description")
    search_fields = ("airport__code", "airport__city", "description")
    list_filter = ("frequency_type",)


@admin.register(FlightBooking)
class FlightBookingAdmin(admin.ModelAdmin):
    list_display = ("booking", "departure_city", "arrival_city", "departure_date", "return_date", "passengers")
    search_fields = ("departure_city", "arrival_city")
