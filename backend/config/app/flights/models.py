from django.db import models
from app.bookings.models import Booking


class Country(models.Model):
    code = models.CharField(max_length=2, primary_key=True)
    name = models.CharField(max_length=100, db_index=True)
    continent = models.CharField(max_length=2, blank=True)

    class Meta:
        ordering = ("name",)

    def __str__(self):
        return f"{self.name} ({self.code})"


class Airport(models.Model):
    code = models.CharField(max_length=3, unique=True, db_index=True)
    ident = models.CharField(max_length=10, blank=True, db_index=True)
    airport_type = models.CharField(max_length=30, blank=True)
    city = models.CharField(max_length=100, db_index=True)
    name = models.CharField(max_length=255, db_index=True)
    country = models.CharField(max_length=100, db_index=True)
    country_code = models.CharField(max_length=2, blank=True, db_index=True)
    region_code = models.CharField(max_length=10, blank=True)
    latitude = models.DecimalField(max_digits=10, decimal_places=7, null=True, blank=True)
    longitude = models.DecimalField(max_digits=10, decimal_places=7, null=True, blank=True)
    scheduled_service = models.BooleanField(default=True)

    class Meta:
        ordering = ("city", "name")
        indexes = [
            models.Index(fields=["city", "country"], name="airport_city_country_idx"),
            models.Index(fields=["country_code", "city"], name="airport_country_city_idx"),
        ]

    def __str__(self):
        return f"{self.city}, {self.country} ({self.code})"


class AirportFrequency(models.Model):
    airport = models.ForeignKey(Airport, on_delete=models.CASCADE, related_name="frequencies")
    frequency_type = models.CharField(max_length=50, blank=True)
    description = models.CharField(max_length=255, blank=True)
    frequency_mhz = models.DecimalField(max_digits=8, decimal_places=3)

    class Meta:
        ordering = ("airport__code", "frequency_type", "frequency_mhz")
        constraints = [
            models.UniqueConstraint(
                fields=["airport", "frequency_type", "description", "frequency_mhz"],
                name="unique_airport_frequency",
            )
        ]

    def __str__(self):
        return f"{self.airport.code} {self.frequency_mhz} MHz"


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
