from urllib.parse import urlencode

from fastapi import Request

from app.config import Settings


def build_pagination_links(
    request: Request,
    settings: Settings,
    *,
    page: int,
    page_size: int,
    total_count: int,
) -> tuple[str | None, str | None]:
    if page_size <= 0:
        return None, None

    offset = (page - 1) * page_size
    params: dict[str, str] = {}
    for key, value in request.query_params.multi_items():
        if key == "page":
            continue
        params[key] = value
    params["page_size"] = str(page_size)

    base = settings.api_public_url.rstrip("/")
    path = request.url.path

    def link(p: int) -> str:
        params["page"] = str(p)
        query = urlencode(sorted(params.items()))
        return f"{base}{path}?{query}" if query else f"{base}{path}"

    next_url = link(page + 1) if offset + page_size < total_count else None
    prev_url = link(page - 1) if page > 1 else None
    return next_url, prev_url
