from django.db import models


class RequestAttachment(models.Model):
    attachment_id = models.BigAutoField(primary_key=True)
    request = models.OneToOneField(
        "service_requests.ServiceRequest",
        on_delete=models.CASCADE,
        related_name="attachment"
    )
    file_path = models.CharField(max_length=500)
    file_type = models.CharField(max_length=50)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Attachment for {self.request.reference}"
