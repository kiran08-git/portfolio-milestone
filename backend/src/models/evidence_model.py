from pydantic import BaseModel, Field


class EvidenceCreate(BaseModel):
    label: str = Field(min_length=1, max_length=200)
    url: str = Field(min_length=1, max_length=2000)


class EvidenceEdit(BaseModel):
    label: str | None = Field(default=None, min_length=1, max_length=200)
    url: str | None = Field(default=None, min_length=1, max_length=2000)
