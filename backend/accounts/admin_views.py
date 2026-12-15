from django.contrib.auth import get_user_model
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdministrator
from service_requests.models import ServiceRequest


class AdminOverviewView(APIView):
    permission_classes = [IsAuthenticated, IsAdministrator]

    def get(self, request):
        User = get_user_model()

        users = {
            "total": User.objects.count(),
            "citizens": User.objects.filter(role="citizen").count(),
            "clerks": User.objects.filter(role="clerk").count(),
            "administrators": User.objects.filter(role="administrator").count(),
            "active": User.objects.filter(status="active").count(),
            "inactive": User.objects.filter(status="inactive").count(),
        }

        requests = {
            "total": ServiceRequest.objects.count(),
            "pending": ServiceRequest.objects.filter(status="pending").count(),
            "under_review": ServiceRequest.objects.filter(status="under_review").count(),
            "in_progress": ServiceRequest.objects.filter(status="in_progress").count(),
            "completed": ServiceRequest.objects.filter(status="completed").count(),
            "rejected": ServiceRequest.objects.filter(status="rejected").count(),
        }

        return Response({
            "users": users,
            "requests": requests,
        })

class AdminUserListView(APIView):
    permission_classes = [IsAuthenticated, IsAdministrator]

    def get(self, request):
        User = get_user_model()
        users = User.objects.all().order_by("-date_joined")

        return Response([
            {
                "id": str(user.id),
                "full_name": user.full_name,
                "email": user.email,
                "role": user.role,
                "status": user.status,
                "date_joined": user.date_joined,
            }
            for user in users
        ])


class AdminUserStatusView(APIView):
    permission_classes = [IsAuthenticated, IsAdministrator]

    def patch(self, request, user_id):
        User = get_user_model()

        try:
            user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return Response({"error": "User not found."}, status=404)

        if user.id == request.user.id:
            return Response(
                {"error": "You cannot deactivate your own account."},
                status=400
            )

        status = request.data.get("status")

        if status not in ["active", "inactive"]:
            return Response(
                {"error": "Status must be active or inactive."},
                status=400
            )

        user.status = status
        user.save(update_fields=["status"])

        return Response({
            "message": "User status updated successfully.",
            "id": str(user.id),
            "status": user.status,
        })
