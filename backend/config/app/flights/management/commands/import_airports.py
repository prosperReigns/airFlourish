import csv
import json
import re
from pathlib import Path

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from app.flights.models import Airport


IATA_CODE = re.compile(r"^[A-Z]{3}$")


class Command(BaseCommand):
    help = (
        "Import airport reference data. Supports the OpenFlights airports.csv "
        "format and the legacy code,city,name,country format."
    )

    def add_arguments(self, parser):
        parser.add_argument("file_path", type=str, help="Airport CSV or JSON file.")
        parser.add_argument(
            "--countries",
            dest="countries_file",
            type=str,
            help="Optional countries.csv file used to resolve ISO country codes.",
        )

    def handle(self, *args, **options):
        file_path = Path(options["file_path"]).expanduser()
        if not file_path.is_file():
            raise CommandError(f"Airport file not found: {file_path}")

        countries = self._load_countries(options.get("countries_file"))
        records = self._load_records(file_path)
        created = updated = skipped = 0

        with transaction.atomic():
            for record in records:
                airport = self._normalize_record(record, countries)
                if airport is None:
                    skipped += 1
                    continue

                _, was_created = Airport.objects.update_or_create(
                    code=airport["code"],
                    defaults={
                        "city": airport["city"],
                        "name": airport["name"],
                        "country": airport["country"],
                    },
                )
                if was_created:
                    created += 1
                else:
                    updated += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Airport import complete: {created} created, "
                f"{updated} updated, {skipped} skipped."
            )
        )

    def _load_countries(self, file_path):
        if not file_path:
            return {}
        path = Path(file_path).expanduser()
        if not path.is_file():
            raise CommandError(f"Countries file not found: {path}")
        with path.open("r", encoding="utf-8-sig", newline="") as handle:
            return {
                (row.get("code") or "").strip().upper():
                (row.get("name") or "").strip()
                for row in csv.DictReader(handle)
                if row.get("code") and row.get("name")
            }

    def _load_records(self, file_path):
        suffix = file_path.suffix.lower()
        if suffix == ".json":
            with file_path.open("r", encoding="utf-8") as handle:
                payload = json.load(handle)
            if isinstance(payload, dict):
                payload = payload.get("airports", [])
            if not isinstance(payload, list):
                raise CommandError("JSON file must contain a list of airports.")
            return payload
        if suffix in {".csv", ".txt"}:
            with file_path.open("r", encoding="utf-8-sig", newline="") as handle:
                return list(csv.DictReader(handle))
        raise CommandError("Unsupported file type. Use .csv or .json.")

    def _normalize_record(self, record, countries):
        # OpenFlights reference format.
        if "iata_code" in record:
            code = (record.get("iata_code") or "").strip().upper()
            city = (record.get("municipality") or "").strip()
            name = (record.get("name") or "").strip()
            country_code = (record.get("iso_country") or "").strip().upper()
            country = countries.get(country_code, country_code)
            airport_type = (record.get("type") or "").strip().lower()
            scheduled = (record.get("scheduled_service") or "").strip().lower()

            if airport_type in {"closed", "heliport", "seaplane_base"}:
                return None
            if scheduled not in {"yes", "true", "1"} and airport_type not in {
                "large_airport", "medium_airport"
            }:
                return None
        else:
            # Backwards-compatible format used by the original importer.
            code = (record.get("code") or "").strip().upper()
            city = (record.get("city") or "").strip()
            name = (record.get("name") or "").strip()
            country = (record.get("country") or "").strip()

        if not IATA_CODE.fullmatch(code):
            return None
        if not all((city, name, country)):
            return None

        return {"code": code, "city": city, "name": name, "country": country}
