from fastapi import HTTPException
from supabase import Client

from src.models.evidence_model import EvidenceCreate, EvidenceEdit
from src.repository import evidence_repository
from src.utils.validators import validate_evidence_url


def list_evidence(client: Client, user_id: str, milestone_id: str) -> list[dict]:
    """List evidence items for a milestone visible to the user."""
    if not evidence_repository.is_milestone_participant(client, milestone_id, user_id):
        raise HTTPException(status_code=404, detail="Milestone not found")
    return evidence_repository.list_milestone_evidence(client, milestone_id)


def add_evidence(client: Client, user_id: str, milestone_id: str, payload: EvidenceCreate) -> dict:
    """Attach a new evidence link to an editable milestone."""
    validate_evidence_url(payload.url)
    if not evidence_repository.is_editable_milestone_for_creator(client, milestone_id, user_id):
        raise HTTPException(status_code=403, detail="Evidence can only be changed by the founder before review")

    created = evidence_repository.insert_evidence(
        client,
        milestone_id,
        user_id,
        payload.label.strip(),
        payload.url.strip(),
    )
    if not created:
        raise HTTPException(status_code=500, detail="Could not add evidence")
    return created


def edit_evidence(client: Client, user_id: str, evidence_id: str, payload: EvidenceEdit) -> dict:
    """Edit an evidence item when its milestone is in an editable state."""
    values = payload.model_dump(exclude_unset=True)
    if not values:
        raise HTTPException(status_code=422, detail="Provide label or URL to edit")
    if "label" in values:
        values["label"] = values["label"].strip()
    if "url" in values:
        validate_evidence_url(values["url"])
        values["url"] = values["url"].strip()

    existing = evidence_repository.get_evidence_for_submitter(client, evidence_id, user_id)
    if not existing:
        raise HTTPException(status_code=404, detail="Evidence not found")

    if not evidence_repository.is_milestone_in_editable_state(client, existing["milestone_id"]):
        raise HTTPException(status_code=403, detail="Evidence cannot be edited while under review")

    updated = evidence_repository.update_evidence(client, evidence_id, values)
    if not updated:
        raise HTTPException(status_code=500, detail="Could not update evidence")
    return updated


def delete_evidence(client: Client, user_id: str, evidence_id: str) -> None:
    """Delete an evidence item when its milestone is in an editable state."""
    existing = evidence_repository.get_evidence_for_submitter(client, evidence_id, user_id)
    if not existing:
        raise HTTPException(status_code=404, detail="Evidence not found")

    if not evidence_repository.is_milestone_in_editable_state(client, existing["milestone_id"]):
        raise HTTPException(status_code=403, detail="Evidence cannot be deleted while under review")

    evidence_repository.delete_evidence_by_id(client, evidence_id)
