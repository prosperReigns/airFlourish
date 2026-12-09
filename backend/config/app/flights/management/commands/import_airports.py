import csv
import re
from pathlib import Path

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from app.flights.models import Airport, AirportFrequency, Country

IATA_CODE = re.compile(r"^[A-Z]{3}$")


class Command(BaseCommand):
    help = "Import OurAirports countries, airport locations and airport frequencies into the database."

    def add_arguments(self, parser):
        parser.add_argument("--countries", required=True, help="Path to countries.csv")
        parser.add_argument("--airports", required=True, help="Path to airports.csv")
        parser.add_argument("--frequencies", help="Optional path to airport-frequencies.csv")

    def handle(self, *args, **options):
        paths = {key: Path(options[key]).expanduser() for key in ("countries", "airports")}
        if options.get("frequencies"):
            paths["frequencies"] = Path(options["frequencies"]).expanduser()
        for label, path in paths.items():
            if not path.is_file():
                raise CommandError(f"{label.title()} file not found: {path}")

        counts = {"countries": 0, "airports": 0, "frequencies": 0, "skipped_airports": 0, "skipped_frequencies": 0}
        with transaction.atomic():
            country_names = self._import_countries(paths["countries"], counts)
            self._import_airports(paths["airports"], country_names, counts)
            if "frequencies" in paths:
                self._import_frequencies(paths["frequencies"], counts)

        self.stdout.write(self.style.SUCCESS(
            "Reference import complete: "
            f"{counts['countries']} countries, {counts['airports']} airports, "
            f"{counts['frequencies']} frequencies; "
            f"{counts['skipped_airports']} airports and "
            f"{counts['skipped_frequencies']} frequencies skipped."
        ))

    def _rows(self, path):
        with path.open("r", encoding="utf-8-sig", newline="") as handle:
            yield from csv.DictReader(handle)

    def _import_countries(self, path, counts):
        names = {}
        for row in self._rows(path):
            code = (row.get("code") or "").strip().upper()
            name = (row.get("name") or "").strip()
            if len(code) != 2 or not name:
                continue
            Country.objects.update_or_create(
                code=code,
                defaults={"name": name, "continent": (row.get("continent") or "").strip()},
            )
            names[code] = name
            counts["countries"] += 1
        return names

    def _import_airports(self, path, countries, counts):
        for row in self._rows(path):
            code = (row.get("iata_code") or "").strip().upper()
            ident = (row.get("ident") or "").strip().upper()
            airport_type = (row.get("type") or "").strip().lower()
            city = (row.get("municipality") or "").strip()
            name = (row.get("name") or "").strip()
            country_code = (row.get("iso_country") or "").strip().upper()
            country = countries.get(country_code, country_code)
            if (
                not IATA_CODE.fullmatch(code)
                or not ident
                or not city
                or not name
                or not country
                or airport_type not in {"large_airport", "medium_airport"}
                or (row.get("scheduled_service") or "").strip().lower() not in {"yes", "true", "1"}
            ):
                counts["skipped_airports"] += 1
                continue
            Airport.objects.update_or_create(
                code=code,
                defaults={
                    "ident": ident,
                    "airport_type": airport_type,
                    "city": city,
                    "name": name,
                    "country": country,
                    "country_code": country_code,
                    "region_code": (row.get("iso_region") or "").strip(),
                    "latitude": self._decimal(row.get("latitude_deg")),
                    "longitude": self._decimal(row.get("longitude_deg")),
                    "scheduled_service": True,
                },
            )
            counts["airports"] += 1

    def _import_frequencies(self, path, counts):
        airports = dict(Airport.objects.exclude(ident="").values_list("ident", "id"))
        for row in self._rows(path):
            ident = (row.get("airport_ident") or "").strip().upper()
            airport_id = airports.get(ident)
            frequency = self._decimal(row.get("frequency_mhz"))
            if not airport_id or frequency is None:
                counts["skipped_frequencies"] += 1
                continue
            AirportFrequency.objects.update_or_create(
                airport_id=airport_id,
                frequency_type=(row.get("type") or "").strip(),
                description=(row.get("description") or "").strip(),
                frequency_mhz=frequency,
                defaults={},
            )
            counts["frequencies"] += 1

    @staticmethod
    def _decimal(value):
        try:
            return value.strip() or None if value is not None else None
        except AttributeError:
            return None
