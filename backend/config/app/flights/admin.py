from django.contrib import admin
from .models import Airport, AirportFrequency, Country, FlightBooking


@admin.register(Country)
class CountryAdmin(admin.ModelAdmin):
    list_display = ("code", "name", "continent")
    search_fields = ("code", "name")
    ordering = ("name",)


class AirportFrequencyInline(admin.TabularInline):
    model = AirportFrequency
    extra = 0


@admin.register(Airport)
class AirportAdmin(admin.ModelAdmin):
    list_display = ("code", "city", "country", "airport_type", "scheduled_service")
    list_filter = ("country_code", "airport_type", "scheduled_service")
    search_fields = ("code", "ident", "city", "name", "country")
    inlines = (AirportFrequencyInline,)


@admin.register(FlightBooking)
class FlightBookingAdmin(admin.ModelAdmin):
    list_display = ("booking", "departure_city", "arrival_city", "departure_date", "return_date", "passengers")
    search_fields = ("departure_city", "arrival_city")
