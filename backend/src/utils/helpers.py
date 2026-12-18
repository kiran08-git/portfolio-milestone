from supabase import Client


def attach_owner_profiles(client: Client, milestones: list[dict]) -> list[dict]:
    """Attach the milestone creator's name and email without exposing other profiles."""
    creator_ids = list({
        item["creator_id"]
        for item in milestones
        if item.get("creator_id")
    })
    if not creator_ids:
        return milestones

    result = (
        client.table("profiles")
        .select("id, display_name, email")
        .in_("id", creator_ids)
        .execute()
    )
    owners = {profile["id"]: profile for profile in (result.data or [])}

    for item in milestones:
        profile = owners.get(item.get("creator_id"))
        item["owner"] = {
            "id": profile["id"] if profile else item.get("creator_id"),
            "display_name": profile["display_name"] if profile else None,
            "email": profile["email"] if profile else None,
        }
    return milestones
