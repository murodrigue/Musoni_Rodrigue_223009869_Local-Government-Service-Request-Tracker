from django.db import connection
from django.utils import timezone


def generate_reference():
    with connection.cursor() as cursor:
        cursor.execute(
            "SELECT nextval('request_reference_seq')"
        )
        sequence_number = cursor.fetchone()[0]

    year = timezone.localdate().year

    return f"LG-{year}-{sequence_number:06d}"
