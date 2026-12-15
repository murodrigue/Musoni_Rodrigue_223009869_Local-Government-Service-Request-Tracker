from django.contrib.auth import get_user_model
from django.db import transaction
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .identity_authentication import SupabaseIdentityAuthentication


class RegisterProfileView(APIView):
    authentication_classes = [SupabaseIdentityAuthentication]
    permission_classes = [IsAuthenticated]

    def post(self, request):
        identity = request.user
        User = get_user_model()

        full_name = request.data.get("full_name", "").strip()

        if not full_name or len(full_name) > 150:
            return Response(
                {"error": "A valid full name is required (maximum 150 characters)."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        email = User.objects.normalize_email(identity.email)

        try:
            with transaction.atomic():
                user = User.objects.select_for_update().filter(
                    supabase_uid=identity.id
                ).first()

                if user:
                    return Response(
                        {
                            "message": "Your profile already exists.",
                            "role": user.role,
                            "email": user.email,
                        },
                        status=status.HTTP_200_OK,
                    )

                user = User.objects.select_for_update().filter(
                    email__iexact=email
                ).first()

                if user:
                    if user.supabase_uid is not None:
                        return Response(
                            {"error": "This email is already linked to another account."},
                            status=status.HTTP_409_CONFLICT,
                        )

                    user.supabase_uid = identity.id
                    user.save(update_fields=["supabase_uid"])

                else:
                    user = User.objects.create_user(
                        email=email,
                        full_name=full_name,
                        supabase_uid=identity.id,
                        role=User.Role.CITIZEN,
                        status=User.AccountStatus.ACTIVE,
                    )

        except Exception:
            return Response(
                {"error": "Unable to create or link your profile."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(
            {
                "message": "Your profile was created successfully.",
                "full_name": user.full_name,
                "email": user.email,
                "role": user.role,
            },
            status=status.HTTP_201_CREATED,
        )

class ProfileView(APIView):
    authentication_classes = [SupabaseIdentityAuthentication]
    permission_classes = [IsAuthenticated]

    def get(self, request):
        identity = request.user
        User = get_user_model()

        user = User.objects.filter(supabase_uid=identity.id).first()

        if not user:
            return Response(
                {"error": "Your citizen profile was not found. Please register your profile first."},
                status=status.HTTP_404_NOT_FOUND,
            )

        if user.role != User.Role.CITIZEN:
            return Response(
                {"error": "Only citizens can access this profile."},
                status=status.HTTP_403_FORBIDDEN,
            )

        return Response({
            "full_name": user.full_name,
            "email": user.email,
            "role": user.role,
            "status": user.status,
        })

    def patch(self, request):
        identity = request.user
        User = get_user_model()

        user = User.objects.filter(supabase_uid=identity.id).first()

        if not user:
            return Response(
                {"error": "Your citizen profile was not found. Please register your profile first."},
                status=status.HTTP_404_NOT_FOUND,
            )

        if user.role != User.Role.CITIZEN:
            return Response(
                {"error": "Only citizens can update this profile."},
                status=status.HTTP_403_FORBIDDEN,
            )

        full_name = request.data.get("full_name", "")

        if not isinstance(full_name, str):
            return Response(
                {"error": "A valid full name is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        full_name = full_name.strip()

        if not full_name or len(full_name) > 150:
            return Response(
                {"error": "A valid full name is required (maximum 150 characters)."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user.full_name = full_name
        user.save(update_fields=["full_name"])

        return Response({
            "message": "Profile updated successfully.",
            "full_name": user.full_name,
            "email": user.email,
            "role": user.role,
            "status": user.status,
        })
