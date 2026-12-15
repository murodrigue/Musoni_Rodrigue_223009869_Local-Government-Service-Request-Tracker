
from django.shortcuts import get_object_or_404
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Notification


class CitizenNotificationListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        citizen = request.user

        if citizen.role != "citizen":
            raise PermissionDenied(
                "Only citizens can view their notifications."
            )

        notifications = Notification.objects.filter(
            user=citizen
        ).select_related("request").order_by("-created_at")

        results = []

        for notification in notifications:
            results.append({
                "notification_id": notification.notification_id,
                "request_reference": (
                    notification.request.reference
                    if notification.request_id else None
                ),
                "message": notification.message,
                "notification_type": notification.notification_type,
                "is_read": notification.is_read,
                "created_at": notification.created_at,
            })

        return Response({
            "notifications": results,
            "unread_count": notifications.filter(is_read=False).count(),
        })


class MarkNotificationReadView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, notification_id):
        citizen = request.user

        if citizen.role != "citizen":
            raise PermissionDenied(
                "Only citizens can update their notifications."
            )

        notification = get_object_or_404(
            Notification,
            notification_id=notification_id,
            user=citizen,
        )

        notification.is_read = True
        notification.save(update_fields=["is_read"])

        return Response({
            "message": "Notification marked as read.",
            "notification_id": notification.notification_id,
            "is_read": notification.is_read,
        })
