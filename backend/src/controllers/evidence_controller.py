from uuid import UUID
from supabase import Client

from src.models.evidence_model import EvidenceCreate, EvidenceEdit
from src.service import evidence_service


def list_evidence(milestone_id: UUID, auth: tuple[Client, str]) -> list[dict]:
    client, user_id = auth
    return evidence_service.list_evidence(client, user_id, str(milestone_id))


def add_evidence(milestone_id: UUID, payload: EvidenceCreate, auth: tuple[Client, str]) -> dict:
    client, user_id = auth
    return evidence_service.add_evidence(client, user_id, str(milestone_id), payload)


def edit_evidence(evidence_id: UUID, payload: EvidenceEdit, auth: tuple[Client, str]) -> dict:
    client, user_id = auth
    return evidence_service.edit_evidence(client, user_id, str(evidence_id), payload)


def delete_evidence(evidence_id: UUID, auth: tuple[Client, str]) -> None:
    client, user_id = auth
    evidence_service.delete_evidence(client, user_id, str(evidence_id))
