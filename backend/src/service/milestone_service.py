from datetime import date
from fastapi import HTTPException
from supabase import Client

from src.models.milestone_model import MilestoneCreate, MilestoneEdit, MilestoneTransition
from src.repository import milestone_repository
from src.utils.helpers import attach_owner_profiles


def list_milestones(
    client: Client,
    user_id: str,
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
    """List paginated milestones visible to the user."""
    cleaned_search = search.strip()
    if from_date and to_date and from_date > to_date:
        raise HTTPException(status_code=422, detail="from_date must be on or before to_date")

    result = milestone_repository.query_milestones(
        client,
        user_id,
        search=cleaned_search,
        status=status,
        scope=scope,
        from_date=from_date,
        to_date=to_date,
        sort=sort,
        direction=direction,
        page=page,
        page_size=page_size,
    )
    total = result.count or 0
    items = attach_owner_profiles(client, result.data or [])

    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": (total + page_size - 1) // page_size,
    }


def get_milestone(client: Client, user_id: str, milestone_id: str) -> dict:
    """Return a single milestone with owner metadata."""
    milestone = milestone_repository.get_milestone_for_participant(client, milestone_id, user_id)
    if not milestone:
        raise HTTPException(status_code=404, detail="Milestone not found")
    return attach_owner_profiles(client, [milestone])[0]


def create_milestone(client: Client, user_id: str, payload: MilestoneCreate) -> dict:
    """Create a milestone in an owned portfolio and assign a reviewer."""
    reviewer_email = payload.reviewer_email.strip().lower()
    reviewer_id, rpc_missing = milestone_repository.lookup_reviewer_id_by_email(client, reviewer_email)

    if not reviewer_id:
        detail = (
            "Reviewer lookup RPC is not installed in Supabase. Run supabase/0005_reviewer_lookup.sql in your Supabase SQL Editor."
            if rpc_missing
            else "No reviewer profile found for that email"
        )
        raise HTTPException(status_code=404, detail=detail)

    portfolio = milestone_repository.get_owned_portfolio(client, str(payload.portfolio_id), user_id)
    if not portfolio:
        raise HTTPException(status_code=404, detail="Portfolio not found")

    values = payload.model_dump(mode="json", exclude={"reviewer_email"})
    values["reviewer_id"] = reviewer_id
    values["creator_id"] = user_id
    values["status"] = "draft"

    try:
        created = milestone_repository.insert_milestone(client, values)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Could not create milestone: {exc}")

    if not created:
        raise HTTPException(status_code=500, detail="Could not create milestone")
    return created


def edit_milestone(client: Client, user_id: str, milestone_id: str, payload: MilestoneEdit) -> dict:
    """Edit title or description on an owned milestone."""
    values = payload.model_dump(exclude_unset=True)
    if not values:
        raise HTTPException(status_code=422, detail="Provide title or description to edit")

    updated = milestone_repository.update_milestone(client, milestone_id, user_id, values)
    if not updated:
        raise HTTPException(status_code=404, detail="Milestone not found")
    return updated


def transition_milestone(client: Client, milestone_id: str, payload: MilestoneTransition) -> dict:
    """Apply an atomic state transition via Supabase RPC."""
    try:
        result = milestone_repository.rpc_transition_milestone(client, milestone_id, payload.action, payload.note)
    except Exception as exc:
        message = str(exc)
        if "Milestone not found" in message:
            raise HTTPException(status_code=404, detail="Milestone not found")
        if "evidence item" in message:
            raise HTTPException(status_code=422, detail="At least one evidence item is required")
        if "change-request note" in message:
            raise HTTPException(status_code=422, detail="A change-request note is required")
        if "Only reviewers" in message:
            raise HTTPException(status_code=403, detail="Only the assigned reviewer may perform this action")
        if "changed concurrently" in message:
            raise HTTPException(status_code=409, detail="Milestone changed concurrently; retry")
        raise HTTPException(
            status_code=409,
            detail="Transition is not permitted for the current state and role",
        )

    if not result.data:
        raise HTTPException(status_code=500, detail="Transition could not be applied")
    return result.data


def get_milestone_history(client: Client, user_id: str, milestone_id: str) -> list[dict]:
    """Return chronological audit history for a milestone."""
    milestone = milestone_repository.get_milestone_for_participant(client, milestone_id, user_id)
    if not milestone:
        raise HTTPException(status_code=404, detail="Milestone not found")
    return milestone_repository.list_milestone_history(client, milestone_id)
