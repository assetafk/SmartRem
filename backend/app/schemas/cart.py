import uuid
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.product import ProductListItem


class CartAddItem(BaseModel):
    product_id: uuid.UUID
    quantity: int = Field(ge=1, le=9999)


class CartItemUpdate(BaseModel):
    quantity: int = Field(ge=1, le=9999)


class CartItemRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    quantity: int
    line_total: Decimal
    product: ProductListItem


class CartRead(BaseModel):
    items: list[CartItemRead]
    total: Decimal
