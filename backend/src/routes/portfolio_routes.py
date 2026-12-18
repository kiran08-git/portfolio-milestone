from uuid import UUID
from fastapi import APIRouter, Depends
from supabase import Client

from database import get_user_client
from src.controllers import portfolio_controller
from src.models.portfolio_model import PortfolioCreate, PortfolioEdit

router = APIRouter(prefix="/api/portfolios", tags=["Portfolios"])


@router.get("")
def list_portfolios(auth: tuple[Client, str] = Depends(get_user_client)):
    return portfolio_controller.list_portfolios(auth)


@router.post("", status_code=201)
def create_portfolio(payload: PortfolioCreate, auth: tuple[Client, str] = Depends(get_user_client)):
    return portfolio_controller.create_portfolio(payload, auth)


@router.patch("/{portfolio_id}")
def edit_portfolio(
    portfolio_id: UUID,
    payload: PortfolioEdit,
    auth: tuple[Client, str] = Depends(get_user_client),
):
    return portfolio_controller.edit_portfolio(portfolio_id, payload, auth)
