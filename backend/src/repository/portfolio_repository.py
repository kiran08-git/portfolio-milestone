from supabase import Client


def get_user_role(client: Client, user_id: str) -> str:
    """Return the user's application role, defaulting to owner."""
    profile = client.table("profiles").select("role").eq("id", user_id).maybe_single().execute()
    return profile.data.get("role") if profile and profile.data else "owner"


def list_reviewer_portfolio_ids(client: Client, user_id: str) -> list[str]:
    """Return unique portfolio IDs containing milestones assigned to this reviewer."""
    milestones = client.table("milestones").select("portfolio_id").eq("reviewer_id", user_id).execute()
    return list({row["portfolio_id"] for row in (milestones.data or [])})


def list_portfolios_by_ids(client: Client, portfolio_ids: list[str]) -> list[dict]:
    """Fetch portfolios matching the provided IDs ordered newest first."""
    result = client.table("portfolios").select("*").in_("id", portfolio_ids).order("created_at", desc=True).execute()
    return result.data or []


def list_portfolios_by_owner(client: Client, user_id: str) -> list[dict]:
    """Fetch portfolios owned by the user ordered newest first."""
    result = client.table("portfolios").select("*").eq("owner_id", user_id).order("created_at", desc=True).execute()
    return result.data or []


def insert_portfolio(client: Client, owner_id: str, name: str, description: str | None) -> dict | None:
    """Insert a new portfolio row."""
    result = client.table("portfolios").insert({
        "owner_id": owner_id,
        "name": name,
        "description": description,
    }).execute()
    return result.data[0] if result and result.data else None


def update_portfolio(client: Client, portfolio_id: str, owner_id: str, values: dict) -> dict | None:
    """Update an owned portfolio and return the updated row."""
    result = (
        client.table("portfolios")
        .update(values)
        .eq("id", portfolio_id)
        .eq("owner_id", owner_id)
        .execute()
    )
    return result.data[0] if result and result.data else None
