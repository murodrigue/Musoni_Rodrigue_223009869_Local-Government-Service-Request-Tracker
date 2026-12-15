from rest_framework import serializers

from .models import ServiceCategory, ServiceRequest
from .history import RequestStatusHistory


class ServiceCategorySerializer(serializers.ModelSerializer):

    class Meta:
        model = ServiceCategory
        fields = [
            "service_id",
            "service_name",
            "description",
            "sla_working_days",
            "is_active",
        ]
        read_only_fields = ["service_id"]


class ServiceRequestCreateSerializer(serializers.ModelSerializer):

    class Meta:
        model = ServiceRequest
        fields = [
            "request_id",
            "service",
            "cell",
            "title",
            "description",
            "detailed_address",
            "reference",
            "status",
            "sla_working_days",
            "due_date",
            "created_at",
        ]

        read_only_fields = [
            "request_id",
            "reference",
            "status",
            "sla_working_days",
            "due_date",
            "created_at",
        ]

    def validate_service(self, value):
        if not value.is_active:
            raise serializers.ValidationError(
                "This service category is currently unavailable."
            )
        return value


class MyServiceRequestSerializer(serializers.ModelSerializer):
    service_name = serializers.CharField(
        source="service.service_name",
        read_only=True
    )

    class Meta:
        model = ServiceRequest
        fields = [
            "request_id",
            "reference",
            "title",
            "description",
            "service_name",
            "status",
            "sla_working_days",
            "due_date",
            "created_at",
            "updated_at",
        ]
        read_only_fields = fields


class RequestStatusHistorySerializer(serializers.ModelSerializer):
    changed_by_name = serializers.CharField(
        source="changed_by.full_name",
        read_only=True
    )

    class Meta:
        model = RequestStatusHistory
        fields = [
            "history_id",
            "old_status",
            "new_status",
            "changed_by_name",
            "comment",
            "changed_at",
        ]
        read_only_fields = fields


class MyServiceRequestDetailSerializer(MyServiceRequestSerializer):
    status_history = RequestStatusHistorySerializer(
        many=True,
        read_only=True
    )

    class Meta(MyServiceRequestSerializer.Meta):
        fields = MyServiceRequestSerializer.Meta.fields + [
            "status_history",
        ]

class ClerkServiceRequestSerializer(serializers.ModelSerializer):
    service_name = serializers.CharField(
        source="service.service_name",
        read_only=True
    )
    citizen_name = serializers.CharField(
        source="citizen.full_name",
        read_only=True
    )

    class Meta:
        model = ServiceRequest
        fields = [
            "request_id",
            "reference",
            "title",
            "service_name",
            "citizen_name",
            "status",
            "sla_working_days",
            "due_date",
            "created_at",
        ]
        read_only_fields = fields


class ClerkStatusUpdateSerializer(serializers.Serializer):
    status = serializers.ChoiceField(
        choices=ServiceRequest.Status.choices
    )
    comment = serializers.CharField(
        required=False,
        allow_blank=True
    )

class ClerkServiceRequestDetailSerializer(ClerkServiceRequestSerializer):
    description = serializers.CharField(read_only=True)
    detailed_address = serializers.CharField(read_only=True)
    updated_at = serializers.DateTimeField(read_only=True)
    status_history = RequestStatusHistorySerializer(
        many=True,
        read_only=True
    )

    class Meta(ClerkServiceRequestSerializer.Meta):
        fields = ClerkServiceRequestSerializer.Meta.fields + [
            "description",
            "detailed_address",
            "updated_at",
            "status_history",
        ]
