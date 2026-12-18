from urllib.parse import urlparse
from fastapi import HTTPException


def validate_evidence_url(url: str) -> None:
    """Ensure evidence URLs use http or https and include a valid network host."""
    parsed = urlparse(url.strip())
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        raise HTTPException(status_code=422, detail="Evidence URL must be a valid http or https URL")
