from fastapi import Header, HTTPException
from supabase import Client, create_client

from config import SUPABASE_KEY, SUPABASE_URL


def create_supabase_client() -> Client:
    """Create a base Supabase client using configured project credentials."""
    return create_client(SUPABASE_URL, SUPABASE_KEY)


def get_user_client(
    authorization: str | None = Header(default=None),
) -> tuple[Client, str]:
    """Validate the Supabase access token and create a user-scoped client."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="A valid sign-in is required")

    access_token = authorization.removeprefix("Bearer ").strip()
    if not access_token:
        raise HTTPException(status_code=401, detail="A valid sign-in is required")

    client = create_supabase_client()

    try:
        user_response = client.auth.get_user(access_token)
        user = user_response.user
        if user is None:
            raise HTTPException(status_code=401, detail="Invalid or expired token")

        client.postgrest.auth(access_token)
        return client, str(user.id)
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
