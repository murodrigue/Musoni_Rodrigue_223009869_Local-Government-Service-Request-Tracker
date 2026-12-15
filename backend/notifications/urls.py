
from django.urls import path

from .views import CitizenNotificationListView, MarkNotificationReadView

urlpatterns = [
    path("", CitizenNotificationListView.as_view(), name="citizen-notifications"),
    path(
        "<int:notification_id>/read/",
        MarkNotificationReadView.as_view(),
        name="mark-notification-read",
    ),
]
