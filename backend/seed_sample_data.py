import os
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

import django
django.setup()

from datetime import timedelta
from django.db import connection, transaction
from django.utils import timezone

from accounts.models import User
from locations.models import District, Sector, Cell
from service_requests.models import ServiceCategory, ServiceRequest


def add_working_days(start_date, number_of_days):
    current = start_date
    added = 0

    while added < number_of_days:
        current += timedelta(days=1)
        if current.weekday() < 5:
            added += 1

    return current


with transaction.atomic():

    if ServiceRequest.objects.exists():
        raise Exception(
            "Requests already exist. Stopping to avoid duplicate sample data."
        )

    # Reset sequence because the earlier test used number 1.
    with connection.cursor() as cursor:
        cursor.execute(
            "ALTER SEQUENCE request_reference_seq RESTART WITH 1"
        )

    # 1. Create demo location records.
    district, _ = District.objects.get_or_create(
        district_name="Demo District"
    )

    north, _ = Sector.objects.get_or_create(
        district=district,
        sector_name="North Demo Sector"
    )

    south, _ = Sector.objects.get_or_create(
        district=district,
        sector_name="South Demo Sector"
    )

    cells = []

    for name in ["North Cell 1", "North Cell 2"]:
        cell, _ = Cell.objects.get_or_create(
            sector=north,
            cell_name=name
        )
        cells.append(cell)

    for name in ["South Cell 1", "South Cell 2"]:
        cell, _ = Cell.objects.get_or_create(
            sector=south,
            cell_name=name
        )
        cells.append(cell)

    # 2. Create demo users without usable Django passwords.
    demo_users = [
        ("citizen.one@example.test", "Demo Citizen One", "citizen"),
        ("citizen.two@example.test", "Demo Citizen Two", "citizen"),
        ("clerk.demo@example.test", "Demo Clerk", "clerk"),
    ]

    users = {}

    for email, full_name, role in demo_users:
        user = User.objects.filter(email=email).first()

        if user is None:
            user = User.objects.create_user(
                email=email,
                password=None,
                full_name=full_name,
                role=role,
                status="active"
            )

        users[email] = user

    # 3. Create service categories and their example SLA durations.
    category_data = [
        ("Water Supply", "Water supply and leakage complaints.", 3),
        ("Street Lighting", "Streetlight faults and outages.", 5),
        ("Road Maintenance", "Damaged roads and potholes.", 10),
        ("Waste Collection", "Missed waste collection requests.", 2),
        ("Drainage", "Blocked drainage and water flow problems.", 5),
        ("Other Services", "Other local government service requests.", 7),
    ]

    categories = {}

    for name, description, sla in category_data:
        category, _ = ServiceCategory.objects.get_or_create(
            service_name=name,
            defaults={
                "description": description,
                "sla_working_days": sla,
                "is_active": True
            }
        )
        categories[name] = category

    # 4. Prepare ten illustrative service requests.
    request_data = [
        ("citizen.one@example.test", "Water Supply",
         "Water leakage", "A water pipe is leaking near the main road.",
         "Near North Cell 1", "pending", 0),

        ("citizen.two@example.test", "Street Lighting",
         "Streetlight not working", "The streetlight has stopped working.",
         "Near North Cell 2", "under_review", 1),

        ("citizen.one@example.test", "Road Maintenance",
         "Road potholes", "Several potholes need repair.",
         "North Cell 1 main road", "in_progress", 0),

        ("citizen.two@example.test", "Waste Collection",
         "Missed waste collection", "Waste was not collected on the scheduled day.",
         "South Cell 1", "pending", 2),

        ("citizen.one@example.test", "Drainage",
         "Blocked drainage", "The drainage channel is blocked.",
         "South Cell 2", "completed", 3),

        ("citizen.two@example.test", "Other Services",
         "Public facility concern", "A public facility requires attention.",
         "North Cell 2", "pending", 1),

        ("citizen.one@example.test", "Water Supply",
         "Low water pressure", "Water pressure is very low.",
         "South Cell 1", "under_review", 2),

        ("citizen.two@example.test", "Road Maintenance",
         "Damaged roadside", "The roadside needs maintenance.",
         "North Cell 1", "in_progress", 0),

        ("citizen.one@example.test", "Street Lighting",
         "Broken streetlight", "A streetlight is damaged.",
         "South Cell 2", "rejected", 3),

        ("citizen.two@example.test", "Waste Collection",
         "Waste collection request", "Please arrange waste collection.",
         "North Cell 2", "pending", 1),
    ]

    today = timezone.localdate()

    for index, item in enumerate(request_data):
        email, category_name, title, description, address, status, cell_index = item

        category = categories[category_name]
        citizen = users[email]
        cell = cells[cell_index]

        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT nextval('request_reference_seq')"
            )
            number = cursor.fetchone()[0]

        reference = f"LG-{today.year}-{number:06d}"

        due_date = add_working_days(
            today,
            category.sla_working_days
        )

        ServiceRequest.objects.create(
            citizen=citizen,
            service=category,
            cell=cell,
            reference=reference,
            title=title,
            description=description,
            detailed_address=address,
            status=status,
            sla_working_days=category.sla_working_days,
            due_date=due_date
        )

    print("\nSAMPLE DATA CREATED SUCCESSFULLY")
    print("Districts:", District.objects.count())
    print("Sectors:", Sector.objects.count())
    print("Cells:", Cell.objects.count())
    print("Users:", User.objects.count())
    print("Service categories:", ServiceCategory.objects.count())
    print("Service requests:", ServiceRequest.objects.count())

    print("\nGenerated request references:")
    for request in ServiceRequest.objects.order_by("request_id"):
        print(request.reference, "-", request.title)
