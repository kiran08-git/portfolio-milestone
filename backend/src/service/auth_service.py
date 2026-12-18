import httpx
from fastapi import HTTPException
from supabase import Client

from config import SUPABASE_KEY, SUPABASE_URL
from src.repository import auth_repository


def login_user(email: str, password: str) -> dict:
    """Authenticate email/password via Supabase and return access token payload."""
    if not SUPABASE_URL or not SUPABASE_KEY:
        raise HTTPException(status_code=500, detail="Supabase configuration is missing")

    try:
        response = auth_repository.request_password_token(email.strip(), password)
    except httpx.RequestError:
        raise HTTPException(status_code=502, detail="Could not reach Supabase authentication")

    if response.status_code >= 400:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    data = response.json()
    access_token = data.get("access_token")
    if not access_token:
        raise HTTPException(status_code=401, detail="Supabase did not return an access token")

    return {
        "access_token": access_token,
        "expires_in": data.get("expires_in"),
        "user": data.get("user"),
    }


def signup_user(display_name: str, email: str, password: str) -> dict:
    """Register a new user via Supabase and return token or confirmation status."""
    if not SUPABASE_URL or not SUPABASE_KEY:
        raise HTTPException(status_code=500, detail="Supabase configuration is missing")

    normalized_email = email.strip().lower()
    try:
        response = auth_repository.request_signup(normalized_email, password, display_name.strip())
    except httpx.RequestError:
        raise HTTPException(status_code=502, detail="Could not reach Supabase authentication")

    if response.status_code >= 400:
        try:
            detail = response.json().get("msg") or response.json().get("error_description")
        except Exception:
            detail = None
        if response.status_code == 429:
            raise HTTPException(
                status_code=429,
                detail="Email sign-up rate limit reached. Wait before trying again or configure custom SMTP.",
            )
        raise HTTPException(status_code=400, detail=detail or "Could not create account")

    data = response.json()
    access_token = data.get("access_token")
    return {
        "access_token": access_token,
        "requires_email_confirmation": not bool(access_token),
        "user": data.get("user"),
    }


def get_profile(client: Client, user_id: str) -> dict:
    """Return the authenticated user's profile or raise 404."""
    profile = auth_repository.get_profile_by_id(client, user_id)
    if not profile:
        raise HTTPException(status_code=404, detail="Application profile not found")
    return profile
