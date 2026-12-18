from uuid import UUID
from fastapi import APIRouter, Depends
from supabase import Client

from database import get_user_client
from src.controllers import evidence_controller
from src.models.evidence_model import EvidenceCreate, EvidenceEdit

router = APIRouter(prefix="/api", tags=["Evidence"])


@router.get("/milestones/{milestone_id}/evidence")
def list_evidence(milestone_id: UUID, auth: tuple[Client, str] = Depends(get_user_client)):
    return evidence_controller.list_evidence(milestone_id, auth)


@router.post("/milestones/{milestone_id}/evidence", status_code=201)
def add_evidence(
    milestone_id: UUID,
    payload: EvidenceCreate,
    auth: tuple[Client, str] = Depends(get_user_client),
):
    return evidence_controller.add_evidence(milestone_id, payload, auth)


@router.patch("/evidence/{evidence_id}")
def edit_evidence(
    evidence_id: UUID,
    payload: EvidenceEdit,
    auth: tuple[Client, str] = Depends(get_user_client),
):
    return evidence_controller.edit_evidence(evidence_id, payload, auth)


@router.delete("/evidence/{evidence_id}", status_code=204)
def delete_evidence(evidence_id: UUID, auth: tuple[Client, str] = Depends(get_user_client)):
    evidence_controller.delete_evidence(evidence_id, auth)
