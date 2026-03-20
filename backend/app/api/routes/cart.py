from decimal import Decimal
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.deps import get_cart_for_read, get_cart_for_write
from app.database import get_db
from app.models import Cart, CartItem, Product
from app.schemas.cart import CartAddItem, CartItemRead, CartItemUpdate, CartRead
from app.schemas.product import ProductListItem

router = APIRouter()


def _serialize_cart(cart: Cart) -> CartRead:
    total = Decimal("0")
    items_out: list[CartItemRead] = []
    for item in cart.items:
        line = item.product.price * item.quantity
        total += line
        items_out.append(
            CartItemRead(
                id=item.id,
                quantity=item.quantity,
                line_total=line,
                product=ProductListItem.model_validate(item.product),
            )
        )
    return CartRead(items=items_out, total=total)


async def _load_cart_eager(db: AsyncSession, cart_id: UUID) -> Cart | None:
    result = await db.execute(
        select(Cart)
        .where(Cart.id == cart_id)
        .options(selectinload(Cart.items).selectinload(CartItem.product))
    )
    return result.scalar_one_or_none()


@router.get("/", response_model=CartRead)
async def get_cart(
    db: Annotated[AsyncSession, Depends(get_db)],
    cart: Annotated[Cart | None, Depends(get_cart_for_read)],
) -> CartRead:
    if cart is None:
        return CartRead(items=[], total=Decimal("0"))
    loaded = await _load_cart_eager(db, cart.id)
    if loaded is None:
        return CartRead(items=[], total=Decimal("0"))
    return _serialize_cart(loaded)


@router.post("/", response_model=CartRead, status_code=status.HTTP_200_OK)
async def add_to_cart(
    body: CartAddItem,
    db: Annotated[AsyncSession, Depends(get_db)],
    cart: Annotated[Cart, Depends(get_cart_for_write)],
) -> CartRead:
    p_result = await db.execute(select(Product).where(Product.id == body.product_id))
    product = p_result.scalar_one_or_none()
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    i_result = await db.execute(
        select(CartItem).where(
            CartItem.cart_id == cart.id,
            CartItem.product_id == body.product_id,
        )
    )
    line = i_result.scalar_one_or_none()
    if line:
        line.quantity += body.quantity
    else:
        db.add(
            CartItem(
                cart_id=cart.id,
                product_id=body.product_id,
                quantity=body.quantity,
            )
        )
    await db.commit()
    loaded = await _load_cart_eager(db, cart.id)
    assert loaded is not None
    return _serialize_cart(loaded)


@router.put("/{item_id}/", response_model=CartRead)
async def update_cart_item(
    item_id: UUID,
    body: CartItemUpdate,
    db: Annotated[AsyncSession, Depends(get_db)],
    cart: Annotated[Cart, Depends(get_cart_for_write)],
) -> CartRead:
    result = await db.execute(
        select(CartItem).where(
            CartItem.id == item_id,
            CartItem.cart_id == cart.id,
        )
    )
    item = result.scalar_one_or_none()
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cart item not found")
    item.quantity = body.quantity
    await db.commit()
    loaded = await _load_cart_eager(db, cart.id)
    assert loaded is not None
    return _serialize_cart(loaded)


@router.delete("/{item_id}/", status_code=status.HTTP_204_NO_CONTENT)
async def delete_cart_item(
    item_id: UUID,
    db: Annotated[AsyncSession, Depends(get_db)],
    cart: Annotated[Cart, Depends(get_cart_for_write)],
) -> None:
    result = await db.execute(
        select(CartItem).where(
            CartItem.id == item_id,
            CartItem.cart_id == cart.id,
        )
    )
    item = result.scalar_one_or_none()
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cart item not found")
    await db.execute(
        delete(CartItem).where(
            CartItem.id == item_id,
            CartItem.cart_id == cart.id,
        )
    )
    await db.commit()
