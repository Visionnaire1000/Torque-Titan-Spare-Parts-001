from urllib.parse import parse_qs
from uuid import UUID

from channels.db import database_sync_to_async
from django.contrib.auth.models import AnonymousUser
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import AccessToken

from app.models import Users


@database_sync_to_async
def get_authenticated_user(user_id):
    try:
        user = Users.objects.get(
            id=UUID(str(user_id))
        )

        if not user.is_active:
            return AnonymousUser()

        if user.role not in [
            "buyer",
            "admin",
            "super_admin",
        ]:
            return AnonymousUser()

        if user.has_expired_initial_password():
            return AnonymousUser()

        return user

    except (Users.DoesNotExist, ValueError, TypeError):
        return AnonymousUser()


class JWTAuthMiddleware:

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        query_params = parse_qs(
            scope.get("query_string", b"").decode()
        )

        tokens = query_params.get("token", [])

        scope["user"] = AnonymousUser()

        if tokens:
            try:
                token = AccessToken(tokens[0])

                user_id = token.get("user_id")

                if user_id:
                    scope["user"] = await get_authenticated_user(
                        user_id
                    )

            except (TokenError, ValueError, TypeError):
                scope["user"] = AnonymousUser()

        return await self.app(scope, receive, send)
