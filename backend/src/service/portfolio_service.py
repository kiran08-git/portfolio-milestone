from fastapi import HTTPException
from supabase import Client

from src.models.portfolio_model import PortfolioCreate, PortfolioEdit
from src.repository import portfolio_repository


def list_portfolios(client: Client, user_id: str) -> list[dict]:
    """List portfolios owned by the user or containing milestones assigned to them."""
    role = portfolio_repository.get_user_role(client, user_id)
    if role == "reviewer":
        ids = portfolio_repository.list_reviewer_portfolio_ids(client, user_id)
        if not ids:
            return []
        return portfolio_repository.list_portfolios_by_ids(client, ids)
    return portfolio_repository.list_portfolios_by_owner(client, user_id)


def create_portfolio(client: Client, user_id: str, payload: PortfolioCreate) -> dict:
    """Create a new portfolio for the authenticated user."""
    created = portfolio_repository.insert_portfolio(client, user_id, payload.name.strip(), payload.description)
    if not created:
        raise HTTPException(status_code=500, detail="Could not create portfolio")
    return created


def edit_portfolio(client: Client, user_id: str, portfolio_id: str, payload: PortfolioEdit) -> dict:
    """Update an owned portfolio's name or description."""
    values = payload.model_dump(exclude_unset=True)
    if not values:
        raise HTTPException(status_code=422, detail="Provide name or description to edit")
    if "name" in values:
        values["name"] = values["name"].strip()
    updated = portfolio_repository.update_portfolio(client, portfolio_id, user_id, values)
    if not updated:
        raise HTTPException(status_code=404, detail="Portfolio not found")
    return updated
