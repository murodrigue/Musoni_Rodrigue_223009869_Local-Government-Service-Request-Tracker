import os
import json
from pathlib import Path

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

import django
django.setup()

from django.db import transaction
from locations.models import Province, District, Sector, Cell

DATA_FILE = Path(__file__).resolve().parent.parent / "rwanda_admin_2022.json"

with DATA_FILE.open("r", encoding="utf-8-sig") as file:
    features = json.load(file)

rows = [feature["attributes"] for feature in features]

if len(rows) != 2148:
    raise ValueError(f"Expected 2148 records, found {len(rows)}")

provinces = {}
districts = {}
sectors = {}
cells = {}

for row in rows:
    province_name = row["province"].strip()
    if province_name == "Estern Province":
        province_name = "Eastern Province"

    province_code = int(row["province_id"])
    district_code = int(row["district_id"])
    sector_code = int(row["sector_id"])
    cell_code = int(row["cell_id"])

    provinces[province_code] = province_name
    districts[district_code] = (row["district"].strip(), province_code)
    sectors[sector_code] = (row["sector"].strip(), district_code)
    cells[cell_code] = (row["cell"].strip(), sector_code)

if (len(provinces), len(districts), len(sectors), len(cells)) != (5, 30, 416, 2148):
    raise ValueError("The source data does not match the expected administrative totals.")

print("Data validated. Starting bulk import...")

with transaction.atomic():
    Province.objects.bulk_create(
        [
            Province(province_name=name, official_code=code)
            for code, name in provinces.items()
        ],
        update_conflicts=True,
        update_fields=["province_name"],
        unique_fields=["official_code"],
        batch_size=500,
    )
    print("Provinces processed.")

    province_map = {
        obj.official_code: obj
        for obj in Province.objects.filter(official_code__in=provinces.keys())
    }

    District.objects.bulk_create(
        [
            District(
                district_name=name,
                official_code=code,
                province_id=province_map[province_code].pk,
            )
            for code, (name, province_code) in districts.items()
        ],
        update_conflicts=True,
        update_fields=["district_name", "province"],
        unique_fields=["official_code"],
        batch_size=500,
    )
    print("Districts processed.")

    district_map = {
        obj.official_code: obj
        for obj in District.objects.filter(official_code__in=districts.keys())
    }

    Sector.objects.bulk_create(
        [
            Sector(
                sector_name=name,
                official_code=code,
                district_id=district_map[district_code].pk,
            )
            for code, (name, district_code) in sectors.items()
        ],
        update_conflicts=True,
        update_fields=["sector_name", "district"],
        unique_fields=["official_code"],
        batch_size=500,
    )
    print("Sectors processed.")

    sector_map = {
        obj.official_code: obj
        for obj in Sector.objects.filter(official_code__in=sectors.keys())
    }

    Cell.objects.bulk_create(
        [
            Cell(
                cell_name=name,
                official_code=code,
                sector_id=sector_map[sector_code].pk,
            )
            for code, (name, sector_code) in cells.items()
        ],
        update_conflicts=True,
        update_fields=["cell_name", "sector"],
        unique_fields=["official_code"],
        batch_size=500,
    )
    print("Cells processed.")

print("\nOfficial Rwanda locations imported successfully.")
print("Provinces:", Province.objects.filter(official_code__isnull=False).count())
print("Districts:", District.objects.filter(official_code__isnull=False).count())
print("Sectors:", Sector.objects.filter(official_code__isnull=False).count())
print("Cells:", Cell.objects.filter(official_code__isnull=False).count())
print("Existing requests:", __import__("service_requests.models", fromlist=["ServiceRequest"]).ServiceRequest.objects.count())


