from django.db import models
from app.bookings.models import Booking


class Country(models.Model):
    """Country reference rows imported from the supplied dataset."""
    code = models.CharField(max_length=2, primary_key=True)
    name = models.CharField(max_length=120, db_index=True)
    continent = models.CharField(max_length=2, blank=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return f"{self.name} ({self.code})"


class Airport(models.Model):
    # code is the canonical IATA code used by Amadeus and the mobile/web clients.
    code = models.CharField(max_length=10, unique=True, db_index=True)
    city = models.CharField(max_length=100, db_index=True)
    name = models.CharField(max_length=255, db_index=True)
    country = models.CharField(max_length=100)
    country_ref = models.ForeignKey(
        Country, null=True, blank=True, on_delete=models.SET_NULL,
        related_name="airports",
    )
    airport_ident = models.CharField(max_length=10, blank=True, db_index=True)
    icao_code = models.CharField(max_length=4, blank=True, db_index=True)
    airport_type = models.CharField(max_length=32, blank=True, db_index=True)
    scheduled_service = models.BooleanField(default=False, db_index=True)
    continent = models.CharField(max_length=2, blank=True)
    latitude_deg = models.FloatField(null=True, blank=True)
    longitude_deg = models.FloatField(null=True, blank=True)

    class Meta:
        ordering = ["city", "name"]
        indexes = [
            models.Index(fields=["city", "country"], name="flights_air_city_country_idx"),
            models.Index(fields=["scheduled_service", "city"], name="flights_air_sched_city_idx"),
        ]

    @property
    def country_code(self):
        return self.country_ref_id or ""

    def __str__(self):
        return f"{self.city} ({self.code})"


class AirportFrequency(models.Model):
    """Airport radio-frequency reference data; not sent to flight suppliers."""
    source_id = models.BigIntegerField(unique=True)
    airport = models.ForeignKey(Airport, on_delete=models.CASCADE, related_name="frequencies")
    airport_ident = models.CharField(max_length=10, blank=True)
    frequency_type = models.CharField(max_length=30, blank=True)
    description = models.CharField(max_length=255, blank=True)
    frequency_mhz = models.DecimalField(max_digits=8, decimal_places=3)

    class Meta:
        ordering = ["frequency_type", "frequency_mhz"]


class FlightBooking(models.Model):
    booking = models.OneToOneField(Booking, on_delete=models.CASCADE)
    departure_city = models.CharField(max_length=100)
    arrival_city = models.CharField(max_length=100)
    departure_date = models.DateField()
    return_date = models.DateField(null=True, blank=True)
    airline = models.CharField(max_length=100)
    passengers = models.IntegerField(default=1)

    def __str__(self):
        return f"{self.departure_city} to {self.arrival_city}"
