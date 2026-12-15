from django.conf import settings
from django.db import models


class ServiceCategory(models.Model):
    service_id = models.BigAutoField(primary_key=True)
    service_name = models.CharField(max_length=120, unique=True)
    description = models.TextField(blank=True)
    sla_working_days = models.PositiveIntegerField(default=7)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.service_name


class ServiceRequest(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        UNDER_REVIEW = "under_review", "Under Review"
        IN_PROGRESS = "in_progress", "In Progress"
        COMPLETED = "completed", "Completed"
        REJECTED = "rejected", "Rejected"

    request_id = models.BigAutoField(primary_key=True)
    citizen = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="service_requests"
    )
    service = models.ForeignKey(
        ServiceCategory,
        on_delete=models.PROTECT,
        related_name="requests"
    )
    cell = models.ForeignKey(
        "locations.Cell",
        on_delete=models.PROTECT,
        related_name="requests"
    )
    reference = models.CharField(max_length=30, unique=True, editable=False)
    title = models.CharField(max_length=200)
    description = models.TextField()
    detailed_address = models.CharField(max_length=255)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING
    )
    sla_working_days = models.PositiveIntegerField()
    due_date = models.DateField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.reference} - {self.title}"


from .attachments import RequestAttachment

from .history import RequestStatusHistory

from .reopenings import ReopeningRequest
