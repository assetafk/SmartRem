from typing import Any

from pydantic import BaseModel, ConfigDict

from app.schemas.product import ProductListItem


class PaginatedProducts(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    count: int
    next: str | None
    previous: str | None
    results: list[ProductListItem]


class ErrorDetail(BaseModel):
    detail: str | dict[str, Any]
