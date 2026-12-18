from uuid import UUID
from pydantic import BaseModel, Field


class MilestoneCreate(BaseModel):
    portfolio_id: UUID
    reviewer_email: str = Field(min_length=3, max_length=254)
    title: str = Field(min_length=1, max_length=200)
    description: str | None = None


class MilestoneEdit(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = None


class MilestoneTransition(BaseModel):
    action: str = Field(pattern=r"^(submit|resubmit|approve|request_changes)$")
    note: str | None = Field(default=None, max_length=2000)
