from datetime import timedelta

from django.utils import timezone


def calculate_due_date(working_days):
    current_date = timezone.localdate()
    days_added = 0

    while days_added < working_days:
        current_date += timedelta(days=1)

        if current_date.weekday() < 5:
            days_added += 1

    return current_date
