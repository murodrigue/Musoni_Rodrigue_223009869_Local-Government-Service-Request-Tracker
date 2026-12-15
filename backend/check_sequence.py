from django.db import connection
from service_requests.models import ServiceRequest

with connection.cursor() as cursor:
    cursor.execute("SELECT last_value, is_called FROM request_reference_seq")
    print("Sequence:", cursor.fetchone())

references = list(
    ServiceRequest.objects.values_list("reference", flat=True)
)

numbers = [
    int(reference.rsplit("-", 1)[-1])
    for reference in references
]

print("Highest existing reference number:", max(numbers, default=0))
