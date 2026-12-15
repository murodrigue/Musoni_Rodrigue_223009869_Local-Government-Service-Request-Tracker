from notifications.models import Notification
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import ServiceCategory, ServiceRequest
from .history import RequestStatusHistory
from .serializers import (
    ServiceCategorySerializer,
    ServiceRequestCreateSerializer,
    MyServiceRequestSerializer,
    MyServiceRequestDetailSerializer,
    ClerkServiceRequestSerializer,
    ClerkServiceRequestDetailSerializer,
    ClerkStatusUpdateSerializer,
)
from .references import generate_reference
from .sla import calculate_due_date


class ServiceCategoryListView(generics.ListAPIView):
    serializer_class = ServiceCategorySerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return ServiceCategory.objects.filter(
            is_active=True
        ).order_by("service_name")


class ServiceRequestCreateView(generics.CreateAPIView):
    serializer_class = ServiceRequestCreateSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        citizen = self.request.user

        if citizen.role != "citizen":
            raise PermissionDenied(
                "Only citizens can submit service requests."
            )

        service = serializer.validated_data["service"]

        with transaction.atomic():
            serializer.save(
                citizen=citizen,
                reference=generate_reference(),
                sla_working_days=service.sla_working_days,
                due_date=calculate_due_date(
                    service.sla_working_days
                ),
            )


class PublicRequestTrackingView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request, reference):
        service_request = get_object_or_404(
            ServiceRequest.objects.select_related("service"),
            reference=reference
        )

        is_overdue = (
            service_request.status not in [
                ServiceRequest.Status.COMPLETED,
                ServiceRequest.Status.REJECTED,
            ]
            and timezone.localdate() > service_request.due_date
        )

        return Response({
            "reference": service_request.reference,
            "status": service_request.status,
            "service_name": service_request.service.service_name,
            "created_at": service_request.created_at,
            "is_overdue": is_overdue,
        })

class MyServiceRequestListView(generics.ListAPIView):
    serializer_class = MyServiceRequestSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        citizen = self.request.user

        if citizen.role != "citizen":
            raise PermissionDenied(
                "Only citizens can view their own requests."
            )

        return ServiceRequest.objects.filter(
            citizen=citizen
        ).prefetch_related("status_history").select_related("service").order_by("-created_at")

class MyServiceRequestDetailView(generics.RetrieveAPIView):
    serializer_class = MyServiceRequestDetailSerializer
    permission_classes = [IsAuthenticated]
    lookup_field = "request_id"

    def get_queryset(self):
        citizen = self.request.user

        if citizen.role != "citizen":
            raise PermissionDenied(
                "Only citizens can view their own requests."
            )

        return ServiceRequest.objects.filter(
            citizen=citizen
        ).prefetch_related("status_history").select_related(
            "service",
            "cell",
            "cell__sector",
            "cell__sector__district",
            "cell__sector__district__province",
        )






class ClerkRequestListView(generics.ListAPIView):
    serializer_class = ClerkServiceRequestSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        if user.role not in ["clerk", "administrator"]:
            raise PermissionDenied(
                "Only clerks and administrators can access all requests."
            )

        return ServiceRequest.objects.select_related(
            "citizen",
            "service"
        ).order_by("-created_at")



class ClerkRequestDetailView(generics.RetrieveAPIView):
    serializer_class = ClerkServiceRequestDetailSerializer
    permission_classes = [IsAuthenticated]
    lookup_field = "request_id"

    def get_queryset(self):
        user = self.request.user

        if user.role not in ["clerk", "administrator"]:
            raise PermissionDenied(
                "Only clerks and administrators can view request details."
            )

        return ServiceRequest.objects.select_related(
            "citizen",
            "service",
            "cell",
            "cell__sector",
            "cell__sector__district",
            "cell__sector__district__province",
        ).prefetch_related("status_history")


class ClerkRequestStatusUpdateView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, request_id):
        if request.user.role not in ["clerk", "administrator"]:
            raise PermissionDenied(
                "Only clerks and administrators can update request status."
            )

        serializer = ClerkStatusUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        with transaction.atomic():
            service_request = get_object_or_404(
                ServiceRequest.objects.select_for_update(),
                request_id=request_id
            )

            old_status = service_request.status
            new_status = serializer.validated_data["status"]
            comment = serializer.validated_data.get("comment", "")

            if old_status == new_status:
                return Response(
                    {"detail": "The request already has this status."},
                    status=400
                )

            service_request.status = new_status
            service_request.save(update_fields=["status", "updated_at"])

            RequestStatusHistory.objects.create(
                request=service_request,
                changed_by=request.user,
                old_status=old_status,
                new_status=new_status,
                comment=comment,
            )
            Notification.objects.create(
                user=service_request.citizen,
                request=service_request,
                message=(
                    f"Your request {service_request.reference} "
                    f"status has changed from {old_status} to {new_status}."
                ),
                notification_type="status_update",
            )

        return Response({
            "message": "Request status updated successfully.",
            "reference": service_request.reference,
            "old_status": old_status,
            "new_status": new_status,
            "comment": comment,
        })
