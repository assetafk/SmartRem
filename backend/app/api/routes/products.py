from decimal import Decimal
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy import Select, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.pagination import build_pagination_links
from app.config import Settings, get_settings
from app.database import get_db
from app.models import Product
from app.schemas.common import PaginatedProducts
from app.schemas.product import ProductListItem, ProductRead

router = APIRouter()


def _apply_product_filters(
    stmt: Select,
    *,
    search: str | None,
    category: str | None,
    min_price: Decimal | None,
    max_price: Decimal | None,
) -> Select:
    if search:
        pattern = f"%{search}%"
        stmt = stmt.where(
            or_(Product.name.ilike(pattern), Product.description.ilike(pattern))
        )
    if category:
        stmt = stmt.where(Product.category == category)
    if min_price is not None:
        stmt = stmt.where(Product.price >= min_price)
    if max_price is not None:
        stmt = stmt.where(Product.price <= max_price)
    return stmt


def _apply_ordering(stmt: Select, ordering: str | None) -> Select:
    if not ordering:
        return stmt.order_by(Product.name.asc())
    desc = ordering.startswith("-")
    field = ordering[1:] if desc else ordering
    if field == "price":
        col = Product.price
    elif field == "name":
        col = Product.name
    else:
        return stmt.order_by(Product.name.asc())
    return stmt.order_by(col.desc() if desc else col.asc())


@router.get("/", response_model=PaginatedProducts)
async def list_products(
    request: Request,
    db: Annotated[AsyncSession, Depends(get_db)],
    settings: Annotated[Settings, Depends(get_settings)],
    search: str | None = Query(None, max_length=500),
    category: str | None = Query(None, max_length=128),
    min_price: Decimal | None = Query(None, ge=0),
    max_price: Decimal | None = Query(None, ge=0),
    ordering: str | None = Query(
        None,
        description="Sort field: price, -price, name, -name",
    ),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
) -> PaginatedProducts:
    base_stmt = select(Product)
    base_stmt = _apply_product_filters(
        base_stmt,
        search=search,
        category=category,
        min_price=min_price,
        max_price=max_price,
    )
    count_stmt = select(func.count()).select_from(base_stmt.subquery())
    total = int(await db.scalar(count_stmt) or 0)

    list_stmt = _apply_ordering(base_stmt, ordering)
    offset = (page - 1) * page_size
    list_stmt = list_stmt.offset(offset).limit(page_size)
    result = await db.execute(list_stmt)
    rows = result.scalars().all()

    next_url, prev_url = build_pagination_links(
        request,
        settings,
        page=page,
        page_size=page_size,
        total_count=total,
    )
    return PaginatedProducts(
        count=total,
        next=next_url,
        previous=prev_url,
        results=[ProductListItem.model_validate(p) for p in rows],
    )


@router.get("/{product_id}/", response_model=ProductRead)
async def get_product(
    product_id: UUID,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> ProductRead:
    result = await db.execute(select(Product).where(Product.id == product_id))
    product = result.scalar_one_or_none()
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    return ProductRead.model_validate(product)
