import sys
from pathlib import Path

_BACKEND_DIR = str(Path(__file__).resolve().parent)
if _BACKEND_DIR not in sys.path:
    sys.path.insert(0, _BACKEND_DIR)

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import CLIENT_ORIGIN
from src.exceptions import register_exception_handlers
from src.models.evidence_model import EvidenceCreate  # noqa: F401 - re-exported for tests
from src.routes import auth_routes, evidence_routes, milestone_routes, portfolio_routes
from src.utils.helpers import attach_owner_profiles  # noqa: F401 - re-exported for tests

app = FastAPI(title="Portfolio Milestones API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        CLIENT_ORIGIN,
        "http://localhost:5500",
        "http://127.0.0.1:5500",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

register_exception_handlers(app)

app.include_router(auth_routes.router)
app.include_router(portfolio_routes.router)
app.include_router(milestone_routes.router)
app.include_router(evidence_routes.router)
