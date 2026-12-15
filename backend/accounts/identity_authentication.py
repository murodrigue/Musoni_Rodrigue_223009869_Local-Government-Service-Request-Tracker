
import os
from dataclasses import dataclass

from rest_framework.authentication import (
    BaseAuthentication,
    get_authorization_header,
)
from rest_framework.exceptions import AuthenticationFailed
from supabase import create_client


@dataclass
class SupabaseIdentity:
    id: str
    email: str
    full_name: str

    @property
    def is_authenticated(self):
        return True


class SupabaseIdentityAuthentication(BaseAuthentication):

    def authenticate(self, request):
        auth_header = get_authorization_header(request).split()

        if not auth_header:
            return None

        if auth_header[0].lower() != b"bearer" or len(auth_header) != 2:
            raise AuthenticationFailed("Invalid authorization header.")

        token = auth_header[1].decode("utf-8")

        try:
            client = create_client(
                os.getenv("SUPABASE_URL"),
                os.getenv("SUPABASE_PUBLISHABLE_KEY"),
            )

            response = client.auth.get_user(token)
            supabase_user = response.user

        except Exception:
            raise AuthenticationFailed(
                "Invalid or expired Supabase access token."
            )

        if supabase_user is None or not supabase_user.email:
            raise AuthenticationFailed(
                "A valid Supabase account is required."
            )

        if not getattr(supabase_user, "email_confirmed_at", None):
            raise AuthenticationFailed(
                "Please confirm your email address before continuing."
            )

        identity = SupabaseIdentity(
            id=str(supabase_user.id),
            email=supabase_user.email,
            full_name=(
                supabase_user.user_metadata.get("full_name", "")
                if supabase_user.user_metadata
                else ""
            ),
        )

        return identity, token

    def authenticate_header(self, request):
        return "Bearer"
