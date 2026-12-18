from datetime import date
from supabase import Client


def query_milestones(
    client: Client,
    user_id: str,
    *,
    search: str,
    status: str | None,
    scope: str,
    from_date: date | None,
    to_date: date | None,
    sort: str,
    direction: str,
    page: int,
    page_size: int,
):
    """Query paginated milestones with filtering and sorting."""
    query = client.table("milestones").select("*", count="exact")

    if scope == "reviewer":
        query = query.eq("reviewer_id", user_id)
    elif scope == "creator":
        query = query.eq("creator_id", user_id)
    else:
        query = query.or_(f"creator_id.eq.{user_id},reviewer_id.eq.{user_id}")

    if status:
        query = query.eq("status", status)
    if search:
        escaped = search.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_").replace(",", "\\,")
        query = query.or_(f"title.ilike.%{escaped}%,description.ilike.%{escaped}%")
    if from_date:
        query = query.gte("created_at", from_date.isoformat())
    if to_date:
        query = query.lte("created_at", f"{to_date.isoformat()}T23:59:59.999999")

    query = query.order(sort, desc=(direction == "desc"))
    if sort != "id":
        query = query.order("id", desc=(direction == "desc"))

    start = (page - 1) * page_size
    return query.range(start, start + page_size - 1).execute()


def get_milestone_for_participant(client: Client, milestone_id: str, user_id: str) -> dict | None:
    """Fetch a single milestone if the user is its creator or assigned reviewer."""
    result = (
        client.table("milestones")
        .select("*")
        .eq("id", milestone_id)
        .or_(f"creator_id.eq.{user_id},reviewer_id.eq.{user_id}")
        .execute()
    )
    return result.data[0] if result and result.data else None


def lookup_reviewer_id_by_email(client: Client, reviewer_email: str) -> tuple[str | None, bool]:
    """Resolve a reviewer profile ID via RPC, falling back to direct profile query."""
    try:
        rpc_res = client.rpc("lookup_reviewer_by_email", {"p_email": reviewer_email}).execute()
        if rpc_res and rpc_res.data:
            return rpc_res.data, False
        return None, False
    except Exception:
        reviewer = (
            client.table("profiles")
            .select("id")
            .eq("email", reviewer_email)
            .maybe_single()
            .execute()
        )
        return (reviewer.data["id"] if reviewer and reviewer.data else None), True


def get_owned_portfolio(client: Client, portfolio_id: str, owner_id: str) -> dict | None:
    """Verify a portfolio exists and is owned by the given user."""
    result = (
        client.table("portfolios")
        .select("id")
        .eq("id", portfolio_id)
        .eq("owner_id", owner_id)
        .maybe_single()
        .execute()
    )
    return result.data if result else None


def insert_milestone(client: Client, values: dict) -> dict | None:
    """Insert a new milestone row."""
    result = client.table("milestones").insert(values).execute()
    return result.data[0] if result and result.data else None


def update_milestone(client: Client, milestone_id: str, creator_id: str, values: dict) -> dict | None:
    """Update a milestone owned by creator_id."""
    result = (
        client.table("milestones")
        .update(values)
        .eq("id", milestone_id)
        .eq("creator_id", creator_id)
        .execute()
    )
    return result.data[0] if result and result.data else None


def rpc_transition_milestone(client: Client, milestone_id: str, action: str, note: str | None):
    """Execute the atomic transition_milestone RPC."""
    return client.rpc(
        "transition_milestone",
        {
            "p_milestone_id": milestone_id,
            "p_action": action,
            "p_note": note,
        },
    ).execute()


def list_milestone_history(client: Client, milestone_id: str) -> list[dict]:
    """Fetch chronological audit history for a milestone."""
    result = (
        client.table("milestone_history")
        .select("id, milestone_id, actor_id, action, previous_state, new_state, note, created_at")
        .eq("milestone_id", milestone_id)
        .order("created_at", desc=False)
        .order("id", desc=False)
        .execute()
    )
    return result.data or []
