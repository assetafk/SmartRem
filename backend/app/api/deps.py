import uuid
from typing import Annotated

from fastapi import Depends, Header, HTTPException, status
from jose import JWTError, jwt
from passlib.context import CryptContext
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import Settings, get_settings
from app.database import get_db
from app.models import Cart, User

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


async def get_current_user_optional(
    db: Annotated[AsyncSession, Depends(get_db)],
    settings: Annotated[Settings, Depends(get_settings)],
    authorization: str | None = Header(None),
) -> User | None:
    if not authorization or not authorization.lower().startswith("bearer "):
        return None
    token = authorization[7:].strip()
    if not token:
        return None
    try:
        payload = jwt.decode(
            token, settings.jwt_secret, algorithms=[settings.jwt_algorithm]
        )
        sub = payload.get("sub")
        if sub is None:
            return None
        user_id = uuid.UUID(sub)
    except (JWTError, ValueError):
        return None
    result = await db.execute(select(User).where(User.id == user_id))
    return result.scalar_one_or_none()


async def get_cart_only(
    db: AsyncSession,
    *,
    user: User | None,
    session_id: str | None,
) -> Cart | None:
    if user is not None:
        result = await db.execute(select(Cart).where(Cart.user_id == user.id))
        return result.scalar_one_or_none()
    if session_id:
        result = await db.execute(select(Cart).where(Cart.session_id == session_id))
        return result.scalar_one_or_none()
    return None


async def get_or_create_cart(
    db: AsyncSession,
    *,
    user: User | None,
    session_id: str | None,
) -> Cart | None:
    if user is not None:
        cart = await get_cart_only(db, user=user, session_id=None)
        if cart is None:
            cart = Cart(user_id=user.id, session_id=None)
            db.add(cart)
            await db.flush()
        return cart
    if session_id:
        cart = await get_cart_only(db, user=user, session_id=session_id)
        if cart is None:
            cart = Cart(session_id=session_id, user_id=None)
            db.add(cart)
            await db.flush()
        return cart
    return None


def require_cart_identifier(
    user: Annotated[User | None, Depends(get_current_user_optional)],
    x_session_id: str | None = Header(None, alias="X-Session-Id"),
) -> tuple[User | None, str | None]:
    return user, x_session_id


async def get_cart_for_read(
    db: Annotated[AsyncSession, Depends(get_db)],
    ids: Annotated[tuple[User | None, str | None], Depends(require_cart_identifier)],
) -> Cart | None:
    user, session_id = ids
    return await get_cart_only(db, user=user, session_id=session_id)


async def get_cart_for_write(
    db: Annotated[AsyncSession, Depends(get_db)],
    ids: Annotated[tuple[User | None, str | None], Depends(require_cart_identifier)],
) -> Cart:
    user, session_id = ids
    cart = await get_or_create_cart(db, user=user, session_id=session_id)
    if cart is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Authentication or X-Session-Id header is required",
        )
    return cart
