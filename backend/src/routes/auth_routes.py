from fastapi import APIRouter, Depends
from supabase import Client

from database import get_user_client
from src.controllers import auth_controller
from src.models.user_model import LoginRequest, SignupRequest

router = APIRouter(prefix="/api", tags=["Auth"])


@router.get("/health")
def health():
    return auth_controller.health_check()


@router.get("/me")
def get_authenticated_profile(auth: tuple[Client, str] = Depends(get_user_client)):
    return auth_controller.get_me(auth)


@router.post("/auth/login")
def login(payload: LoginRequest):
    return auth_controller.login(payload)


@router.post("/auth/signup", status_code=201)
def signup(payload: SignupRequest):
    return auth_controller.signup(payload)
