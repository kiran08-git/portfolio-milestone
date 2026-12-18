from supabase import Client


def is_milestone_participant(client: Client, milestone_id: str, user_id: str) -> bool:
    """Return True if the user is creator or reviewer of the milestone."""
    participant = (
        client.table("milestones")
        .select("id")
        .eq("id", milestone_id)
        .or_(f"creator_id.eq.{user_id},reviewer_id.eq.{user_id}")
        .execute()
    )
    return bool(participant and participant.data)


def list_milestone_evidence(client: Client, milestone_id: str) -> list[dict]:
    """Fetch evidence items for a milestone newest first."""
    result = (
        client.table("evidence")
        .select("*")
        .eq("milestone_id", milestone_id)
        .order("created_at", desc=True)
        .execute()
    )
    return result.data or []


def is_editable_milestone_for_creator(client: Client, milestone_id: str, creator_id: str) -> bool:
    """Check if the milestone is owned by creator_id and in an editable state."""
    milestone = (
        client.table("milestones")
        .select("id,status")
        .eq("id", milestone_id)
        .eq("creator_id", creator_id)
        .in_("status", ["draft", "changes_requested"])
        .execute()
    )
    return bool(milestone and milestone.data)


def insert_evidence(client: Client, milestone_id: str, user_id: str, label: str, url: str) -> dict | None:
    """Insert a new evidence record."""
    result = client.table("evidence").insert({
        "milestone_id": milestone_id,
        "submitted_by": user_id,
        "label": label,
        "url": url,
    }).execute()
    return result.data[0] if result and result.data else None


def get_evidence_for_submitter(client: Client, evidence_id: str, user_id: str) -> dict | None:
    """Fetch an evidence record owned by the given submitter."""
    existing = (
        client.table("evidence")
        .select("milestone_id")
        .eq("id", evidence_id)
        .eq("submitted_by", user_id)
        .execute()
    )
    return existing.data[0] if existing and existing.data else None


def is_milestone_in_editable_state(client: Client, milestone_id: str) -> bool:
    """Check if the milestone is currently draft or changes_requested."""
    milestone = (
        client.table("milestones")
        .select("id")
        .eq("id", milestone_id)
        .in_("status", ["draft", "changes_requested"])
        .execute()
    )
    return bool(milestone and milestone.data)


def update_evidence(client: Client, evidence_id: str, values: dict) -> dict | None:
    """Update an evidence record by ID."""
    result = client.table("evidence").update(values).eq("id", evidence_id).execute()
    return result.data[0] if result and result.data else None


def delete_evidence_by_id(client: Client, evidence_id: str) -> None:
    """Delete an evidence record by ID."""
    client.table("evidence").delete().eq("id", evidence_id).execute()
