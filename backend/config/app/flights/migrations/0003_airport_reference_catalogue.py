# Generated for the airport and country reference catalogue.
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    dependencies = [("flights", "0002_airport")]

    operations = [
        migrations.CreateModel(
            name="Country",
            fields=[
                ("code", models.CharField(max_length=2, primary_key=True, serialize=False)),
                ("name", models.CharField(db_index=True, max_length=120)),
                ("continent", models.CharField(blank=True, max_length=2)),
            ],
            options={"ordering": ["name"]},
        ),
        migrations.AddField("airport", "airport_ident", models.CharField(blank=True, db_index=True, max_length=10)),
        migrations.AddField("airport", "icao_code", models.CharField(blank=True, db_index=True, max_length=4)),
        migrations.AddField("airport", "airport_type", models.CharField(blank=True, db_index=True, max_length=32)),
        migrations.AddField("airport", "scheduled_service", models.BooleanField(db_index=True, default=False)),
        migrations.AddField("airport", "continent", models.CharField(blank=True, max_length=2)),
        migrations.AddField("airport", "latitude_deg", models.FloatField(blank=True, null=True)),
        migrations.AddField("airport", "longitude_deg", models.FloatField(blank=True, null=True)),
        migrations.AddField(
            "airport", "country_ref",
            models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL,
                              related_name="airports", to="flights.country"),
        ),
        migrations.CreateModel(
            name="AirportFrequency",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("source_id", models.BigIntegerField(unique=True)),
                ("airport_ident", models.CharField(blank=True, max_length=10)),
                ("frequency_type", models.CharField(blank=True, max_length=30)),
                ("description", models.CharField(blank=True, max_length=255)),
                ("frequency_mhz", models.DecimalField(decimal_places=3, max_digits=8)),
                ("airport", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE,
                                               related_name="frequencies", to="flights.airport")),
            ],
            options={"ordering": ["frequency_type", "frequency_mhz"]},
        ),
        migrations.AddIndex(
            model_name="airport",
            index=models.Index(fields=["city", "country"], name="flights_air_city_country_idx"),
        ),
        migrations.AddIndex(
            model_name="airport",
            index=models.Index(fields=["scheduled_service", "city"], name="flights_air_sched_city_idx"),
        ),
    ]
