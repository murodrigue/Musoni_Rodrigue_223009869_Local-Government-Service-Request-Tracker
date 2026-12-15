from datetime import date

from django.urls import reverse
from rest_framework.test import APITestCase
from unittest.mock import patch

from accounts.models import User
from locations.models import Province, District, Sector, Cell
from .models import ServiceCategory, ServiceRequest
from .history import RequestStatusHistory


class ServiceRequestAPITests(APITestCase):

    def setUp(self):
        # Create test users
        self.citizen = User.objects.create_user(
            email="citizen@test.com",
            password="TestPassword123!",
            full_name="Test Citizen",
            role="citizen",
        )

        self.other_citizen = User.objects.create_user(
            email="other@test.com",
            password="TestPassword123!",
            full_name="Other Citizen",
            role="citizen",
        )

        self.clerk = User.objects.create_user(
            email="clerk@test.com",
            password="TestPassword123!",
            full_name="Test Clerk",
            role="clerk",
        )

        # Create a test location
        province = Province.objects.create(
            province_name="Test Province"
        )
        district = District.objects.create(
            province=province,
            district_name="Test District",
        )
        sector = Sector.objects.create(
            district=district,
            sector_name="Test Sector",
        )
        self.cell = Cell.objects.create(
            sector=sector,
            cell_name="Test Cell",
        )

        # Create a service category
        self.service = ServiceCategory.objects.create(
            service_name="Street Lighting",
            description="Street lighting services",
            sla_working_days=5,
            is_active=True,
        )

    def create_request(self, citizen=None):
        return ServiceRequest.objects.create(
            citizen=citizen or self.citizen,
            service=self.service,
            cell=self.cell,
            reference="LG-TEST-000001",
            title="Broken street light",
            description="The street light is not working.",
            detailed_address="Test Street, Test Cell",
            status=ServiceRequest.Status.PENDING,
            sla_working_days=5,
            due_date=date(2026, 12, 1),
        )

    def test_citizen_can_submit_request(self):
        self.client.force_authenticate(user=self.citizen)

        payload = {
            "service": self.service.service_id,
            "cell": self.cell.cell_id,
            "title": "Broken street light",
            "description": "The street light is not working.",
            "detailed_address": "Test Street, Test Cell",
        }

        with patch(
            "service_requests.views.generate_reference",
            return_value="LG-TEST-000002",
        ):
            response = self.client.post(
                reverse("service-request-create"),
                payload,
                format="json",
            )

        self.assertEqual(response.status_code, 201)

        created_request = ServiceRequest.objects.get(
            reference="LG-TEST-000002"
        )
        self.assertEqual(created_request.citizen, self.citizen)
        self.assertEqual(
            created_request.status,
            ServiceRequest.Status.PENDING,
        )

    def test_invalid_request_data_returns_400(self):
        self.client.force_authenticate(user=self.citizen)

        payload = {
            "service": self.service.service_id,
            "cell": self.cell.cell_id,
            "description": "A request without a title.",
            "detailed_address": "Test Street",
        }

        response = self.client.post(
            reverse("service-request-create"),
            payload,
            format="json",
        )

        self.assertEqual(response.status_code, 400)

    def test_citizen_cannot_view_another_citizens_request(self):
        other_request = self.create_request(
            citizen=self.other_citizen
        )
        self.client.force_authenticate(user=self.citizen)

        response = self.client.get(
            reverse(
                "my-service-request-detail",
                kwargs={"request_id": other_request.request_id},
            )
        )

        self.assertEqual(response.status_code, 404)

    def test_citizen_cannot_access_clerk_request_list(self):
        self.client.force_authenticate(user=self.citizen)

        response = self.client.get(
            reverse("clerk-request-list")
        )

        self.assertEqual(response.status_code, 403)

    def test_clerk_can_update_request_status(self):
        service_request = self.create_request()
        self.client.force_authenticate(user=self.clerk)

        response = self.client.patch(
            reverse(
                "clerk-request-status-update",
                kwargs={"request_id": service_request.request_id},
            ),
            {
                "status": ServiceRequest.Status.IN_PROGRESS,
                "comment": "Work has started.",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 200)

        service_request.refresh_from_db()
        self.assertEqual(
            service_request.status,
            ServiceRequest.Status.IN_PROGRESS,
        )

        history = RequestStatusHistory.objects.get(
            request=service_request
        )
        self.assertEqual(
            history.old_status,
            ServiceRequest.Status.PENDING,
        )
        self.assertEqual(
            history.new_status,
            ServiceRequest.Status.IN_PROGRESS,
        )
        self.assertEqual(history.changed_by, self.clerk)

    def test_missing_request_returns_404(self):
        self.client.force_authenticate(user=self.clerk)

        response = self.client.get(
            reverse(
                "clerk-request-detail",
                kwargs={"request_id": 999999},
            )
        )

        self.assertEqual(response.status_code, 404)

    def test_public_tracking_does_not_require_login(self):
        service_request = self.create_request()
        self.client.force_authenticate(user=None)

        response = self.client.get(
            reverse(
                "public-request-tracking",
                kwargs={"reference": service_request.reference},
            )
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.data["reference"],
            service_request.reference,
        )
        self.assertEqual(
            response.data["status"],
            ServiceRequest.Status.PENDING,
        )
