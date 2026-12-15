import os
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

import django
django.setup()

from django.apps import apps

names = [
    "accounts.User",
    "locations.District",
    "locations.Sector",
    "locations.Cell",
    "service_requests.ServiceCategory",
    "service_requests.ServiceRequest",
]

for name in names:
    model = apps.get_model(name)
    print(f"\n--- {name} ---")
    for field in model._meta.fields:
        print(
            f"{field.name}: required={not field.blank and not field.null}, "
            f"default={field.default}, choices={field.choices}"
        )
