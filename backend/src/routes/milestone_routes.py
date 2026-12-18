from datetime import date
from typing import Literal
from uuid import UUID
from fastapi import APIRouter, Depends, Query
from supabase import Client

from database import get_user_client
from src.controllers import milestone_controller
from src.models.milestone_model import MilestoneCreate, MilestoneEdit, MilestoneTransition

router = APIRouter(prefix="/api/milestones", tags=["Milestones"])


@router.get("")
def list_milestones(
    search: str = Query(default="", max_length=80),
    status: Literal["draft", "awaiting_review", "approved", "changes_requested"] | None = None,
    scope: Literal["all", "creator", "reviewer"] = "all",
    from_date: date | None = None,
    to_date: date | None = None,
    sort: Literal["created_at", "updated_at", "title", "status"] = "created_at",
    direction: Literal["asc", "desc"] = "desc",
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=50),
    auth: tuple[Client, str] = Depends(get_user_client),
):
    return milestone_controller.list_milestones(
        auth,
        search=search,
        status=status,
        scope=scope,
        from_date=from_date,
        to_date=to_date,
        sort=sort,
        direction=direction,
        page=page,
        page_size=page_size,
    )


@router.get("/{milestone_id}")
def get_milestone(milestone_id: UUID, auth: tuple[Client, str] = Depends(get_user_client)):
    return milestone_controller.get_milestone(milestone_id, auth)


@router.post("", status_code=201)
def create_milestone(payload: MilestoneCreate, auth: tuple[Client, str] = Depends(get_user_client)):
    return milestone_controller.create_milestone(payload, auth)


@router.patch("/{milestone_id}")
def edit_milestone(
    milestone_id: UUID,
    payload: MilestoneEdit,
    auth: tuple[Client, str] = Depends(get_user_client),
):
    return milestone_controller.edit_milestone(milestone_id, payload, auth)


@router.post("/{milestone_id}/transition")
def transition_milestone(
    milestone_id: UUID,
    payload: MilestoneTransition,
    auth: tuple[Client, str] = Depends(get_user_client),
):
    return milestone_controller.transition_milestone(milestone_id, payload, auth)


@router.get("/{milestone_id}/history")
def get_milestone_history(milestone_id: UUID, auth: tuple[Client, str] = Depends(get_user_client)):
    return milestone_controller.get_milestone_history(milestone_id, auth)
