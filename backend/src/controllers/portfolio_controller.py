from uuid import UUID
from supabase import Client

from src.models.portfolio_model import PortfolioCreate, PortfolioEdit
from src.service import portfolio_service


def list_portfolios(auth: tuple[Client, str]) -> list[dict]:
    client, user_id = auth
    return portfolio_service.list_portfolios(client, user_id)


def create_portfolio(payload: PortfolioCreate, auth: tuple[Client, str]) -> dict:
    client, user_id = auth
    return portfolio_service.create_portfolio(client, user_id, payload)


def edit_portfolio(portfolio_id: UUID, payload: PortfolioEdit, auth: tuple[Client, str]) -> dict:
    client, user_id = auth
    return portfolio_service.edit_portfolio(client, user_id, str(portfolio_id), payload)
