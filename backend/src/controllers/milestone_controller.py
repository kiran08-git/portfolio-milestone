from datetime import date
from uuid import UUID
from supabase import Client

from src.models.milestone_model import MilestoneCreate, MilestoneEdit, MilestoneTransition
from src.service import milestone_service


def list_milestones(
    auth: tuple[Client, str],
    *,
    search: str,
    status: str | None,
    scope: str,
    from_date: date | None,
    to_date: date | None,
    sort: str,
    direction: str,
    page: int,
    page_size: int,
) -> dict:
    client, user_id = auth
    return milestone_service.list_milestones(
        client,
        user_id,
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


def get_milestone(milestone_id: UUID, auth: tuple[Client, str]) -> dict:
    client, user_id = auth
    return milestone_service.get_milestone(client, user_id, str(milestone_id))


def create_milestone(payload: MilestoneCreate, auth: tuple[Client, str]) -> dict:
    client, user_id = auth
    return milestone_service.create_milestone(client, user_id, payload)


def edit_milestone(milestone_id: UUID, payload: MilestoneEdit, auth: tuple[Client, str]) -> dict:
    client, user_id = auth
    return milestone_service.edit_milestone(client, user_id, str(milestone_id), payload)


def transition_milestone(milestone_id: UUID, payload: MilestoneTransition, auth: tuple[Client, str]) -> dict:
    client, _ = auth
    return milestone_service.transition_milestone(client, str(milestone_id), payload)


def get_milestone_history(milestone_id: UUID, auth: tuple[Client, str]) -> list[dict]:
    client, user_id = auth
    return milestone_service.get_milestone_history(client, user_id, str(milestone_id))
