import os
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

import django
django.setup()

from service_requests.models import ServiceRequest

for request in ServiceRequest.objects.select_related(
    "citizen", "service", "cell", "cell__sector", "cell__sector__district"
).order_by("request_id"):

    print("-" * 55)
    print("Reference:", request.reference)
    print("Citizen:", request.citizen.full_name)
    print("Service:", request.service.service_name)
    print("Status:", request.get_status_display())
    print("Location:", request.cell.sector.district.district_name,
          ">", request.cell.sector.sector_name,
          ">", request.cell.cell_name)
    print("SLA:", request.sla_working_days, "working days")
    print("Due date:", request.due_date)
