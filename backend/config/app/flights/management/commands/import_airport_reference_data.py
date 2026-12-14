import csv
from decimal import Decimal, InvalidOperation
from pathlib import Path

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from app.flights.models import Airport, AirportFrequency, Country


def read_csv(path):
    try:
        with Path(path).expanduser().open("r", encoding="utf-8-sig", newline="") as handle:
            return list(csv.DictReader(handle))
    except OSError as exc:
        raise CommandError(f"Cannot read {path}: {exc}") from exc


def as_float(value):
    try:
        return float(value) if value not in (None, "") else None
    except (TypeError, ValueError):
        return None


class Command(BaseCommand):
    help = (
        "Import country, IATA airport and airport-frequency reference data into "
        "the database. The source CSV files remain outside the application."
    )

    def add_arguments(self, parser):
        parser.add_argument("--countries", required=True, help="Path to countries.csv")
        parser.add_argument("--airports", required=True, help="Path to airports.csv")
        parser.add_argument("--frequencies", help="Optional path to airport-frequencies.csv")

    @transaction.atomic
    def handle(self, *args, **options):
        country_rows = read_csv(options["countries"])
        airport_rows = read_csv(options["airports"])
        frequency_rows = read_csv(options["frequencies"]) if options.get("frequencies") else []

        countries = []
        country_names = {}
        for row in country_rows:
            code = (row.get("code") or "").strip().upper()
            name = (row.get("name") or "").strip()
            if len(code) != 2 or not name:
                continue
            countries.append(Country(code=code, name=name, continent=(row.get("continent") or "").strip()))
            country_names[code] = name

        Country.objects.bulk_create(
            countries,
            update_conflicts=True,
            update_fields=["name", "continent"],
            unique_fields=["code"],
        )

        airports = []
        for row in airport_rows:
            iata = (row.get("iata_code") or "").strip().upper()
            if not iata:
                continue
            country_code = (row.get("iso_country") or "").strip().upper()
            airport_name = (row.get("name") or "").strip()
            city = (row.get("municipality") or "").strip() or airport_name
            if not airport_name or not city:
                continue
            airports.append(Airport(
                code=iata,
                city=city,
                name=airport_name,
                country=country_names.get(country_code, country_code),
                country_ref_id=country_code if country_code in country_names else None,
                airport_ident=(row.get("ident") or "").strip().upper(),
                icao_code=(row.get("icao_code") or "").strip().upper(),
                airport_type=(row.get("type") or "").strip(),
                scheduled_service=(row.get("scheduled_service") or "").strip().lower() == "yes",
                continent=(row.get("continent") or "").strip(),
                latitude_deg=as_float(row.get("latitude_deg")),
                longitude_deg=as_float(row.get("longitude_deg")),
            ))

        Airport.objects.bulk_create(
            airports,
            update_conflicts=True,
            update_fields=[
                "city", "name", "country", "country_ref", "airport_ident",
                "icao_code", "airport_type", "scheduled_service", "continent",
                "latitude_deg", "longitude_deg",
            ],
            unique_fields=["code"],
        )

        frequency_count = 0
        if frequency_rows:
            airport_by_ident = {
                airport.airport_ident: airport
                for airport in Airport.objects.exclude(airport_ident="")
            }
            frequencies = []
            for row in frequency_rows:
                airport = airport_by_ident.get((row.get("airport_ident") or "").strip().upper())
                if not airport:
                    continue
                try:
                    frequency = Decimal(str(row.get("frequency_mhz") or "").strip())
                except (InvalidOperation, ValueError):
                    continue
                frequencies.append(AirportFrequency(
                    source_id=int(row["id"]),
                    airport=airport,
                    airport_ident=(row.get("airport_ident") or "").strip().upper(),
                    frequency_type=(row.get("type") or "").strip(),
                    description=(row.get("description") or "").strip(),
                    frequency_mhz=frequency,
                ))
            if frequencies:
                AirportFrequency.objects.bulk_create(
                    frequencies,
                    update_conflicts=True,
                    update_fields=["airport", "airport_ident", "frequency_type", "description", "frequency_mhz"],
                    unique_fields=["source_id"],
                )
                frequency_count = len(frequencies)

        self.stdout.write(self.style.SUCCESS(
            f"Imported {len(countries)} countries, {len(airports)} IATA airports "
            f"and {frequency_count} airport frequencies."
        ))
