import httpx
from supabase import Client

from config import SUPABASE_KEY, SUPABASE_URL


def request_password_token(email: str, password: str) -> httpx.Response:
    """Authenticate a user with Supabase GoTrue password grant."""
    return httpx.post(
        f"{SUPABASE_URL.rstrip('/')}/auth/v1/token?grant_type=password",
        headers={
            "apikey": SUPABASE_KEY,
            "Content-Type": "application/json",
        },
        json={"email": email, "password": password},
        timeout=15,
    )


def request_signup(email: str, password: str, display_name: str) -> httpx.Response:
    """Register a new user in Supabase GoTrue."""
    return httpx.post(
        f"{SUPABASE_URL.rstrip('/')}/auth/v1/signup",
        headers={
            "apikey": SUPABASE_KEY,
            "Content-Type": "application/json",
        },
        json={
            "email": email,
            "password": password,
            "data": {"display_name": display_name},
        },
        timeout=15,
    )


def get_profile_by_id(client: Client, user_id: str) -> dict | None:
    """Fetch the authenticated user's application profile."""
    result = (
        client.table("profiles")
        .select("id, display_name, role")
        .eq("id", user_id)
        .maybe_single()
        .execute()
    )
    return result.data if result else None
