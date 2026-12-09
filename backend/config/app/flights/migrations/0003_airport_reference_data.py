from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    dependencies = [("flights", "0002_airport")]

    operations = [
        migrations.AddField(model_name="airport", name="ident", field=models.CharField(blank=True, db_index=True, max_length=10)),
        migrations.AddField(model_name="airport", name="airport_type", field=models.CharField(blank=True, max_length=30)),
        migrations.AddField(model_name="airport", name="country_code", field=models.CharField(blank=True, db_index=True, max_length=2)),
        migrations.AddField(model_name="airport", name="region_code", field=models.CharField(blank=True, max_length=10)),
        migrations.AddField(model_name="airport", name="latitude", field=models.DecimalField(blank=True, decimal_places=7, max_digits=10, null=True)),
        migrations.AddField(model_name="airport", name="longitude", field=models.DecimalField(blank=True, decimal_places=7, max_digits=10, null=True)),
        migrations.AddField(model_name="airport", name="scheduled_service", field=models.BooleanField(default=True)),
        migrations.AlterField(model_name="airport", name="code", field=models.CharField(db_index=True, max_length=3, unique=True)),
        migrations.AlterField(model_name="airport", name="country", field=models.CharField(db_index=True, max_length=100)),
        migrations.CreateModel(name="Country", fields=[
            ("code", models.CharField(max_length=2, primary_key=True, serialize=False)),
            ("name", models.CharField(db_index=True, max_length=100)),
            ("continent", models.CharField(blank=True, max_length=2)),
        ], options={"ordering": ("name",)}),
        migrations.CreateModel(name="AirportFrequency", fields=[
            ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
            ("frequency_type", models.CharField(blank=True, max_length=50)),
            ("description", models.CharField(blank=True, max_length=255)),
            ("frequency_mhz", models.DecimalField(decimal_places=3, max_digits=8)),
            ("airport", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="frequencies", to="flights.airport")),
        ], options={"ordering": ("airport__code", "frequency_type", "frequency_mhz")}),
        migrations.AddIndex(model_name="airport", index=models.Index(fields=["city", "country"], name="flights_air_city_co_6d2a6e_idx")),
        migrations.AddIndex(model_name="airport", index=models.Index(fields=["country_code", "city"], name="flights_air_country_2bb6b8_idx")),
        migrations.AddConstraint(model_name="airportfrequency", constraint=models.UniqueConstraint(fields=("airport", "frequency_type", "description", "frequency_mhz"), name="unique_airport_frequency")),
    ]
