from supabase import Client

from src.models.user_model import LoginRequest, SignupRequest
from src.service import auth_service


def health_check() -> dict:
    return {"status": "ok", "service": "portfolio-milestones"}


def login(payload: LoginRequest) -> dict:
    return auth_service.login_user(payload.email, payload.password)


def signup(payload: SignupRequest) -> dict:
    return auth_service.signup_user(payload.display_name, payload.email, payload.password)


def get_me(auth: tuple[Client, str]) -> dict:
    client, user_id = auth
    return auth_service.get_profile(client, user_id)
