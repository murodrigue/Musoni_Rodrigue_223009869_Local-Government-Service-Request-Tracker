from functools import lru_cache
import os

from django.contrib.auth import get_user_model
from rest_framework.authentication import BaseAuthentication, get_authorization_header
from rest_framework.exceptions import AuthenticationFailed
from supabase import create_client


@lru_cache(maxsize=1)
def get_supabase_client():
    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_PUBLISHABLE_KEY")

    if not url or not key:
        raise RuntimeError("Supabase authentication settings are missing.")

    return create_client(url, key)


class SupabaseAuthentication(BaseAuthentication):

    def authenticate(self, request):
        auth_header = get_authorization_header(request).split()

        if not auth_header:
            return None

        if auth_header[0].lower() != b"bearer":
            return None

        if len(auth_header) != 2:
            raise AuthenticationFailed("Invalid authorization header.")

        token = auth_header[1].decode("utf-8")

        try:
            response = get_supabase_client().auth.get_user(token)
            supabase_user = response.user
        except Exception:
            raise AuthenticationFailed(
                "Invalid or expired Supabase access token."
            )

        if supabase_user is None:
            raise AuthenticationFailed("Supabase user could not be verified.")

        User = get_user_model()

        try:
            user = User.objects.get(supabase_uid=supabase_user.id)
        except (User.DoesNotExist, ValueError):
            raise AuthenticationFailed(
                "No Django profile is linked to this Supabase account."
            )

        if not user.is_active or user.status != "active":
            raise AuthenticationFailed("This account is inactive.")

        return (user, token)

    def authenticate_header(self, request):
        return "Bearer"
