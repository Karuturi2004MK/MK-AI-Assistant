from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.dependencies import get_current_user
from backend.models import User
from backend.schemas import AuthRequest
from backend.security import (
    MAX_PASSWORD_BYTES,
    create_token,
    hash_password,
    verify_password,
)

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register")
def register(data: AuthRequest, db: Session = Depends(get_db)):
    username = data.username.strip().lower()

    if len(data.password.encode()) > MAX_PASSWORD_BYTES:
        raise HTTPException(status_code=400, detail="Password is too long.")

    if db.scalar(select(User).where(User.username == username)):
        raise HTTPException(status_code=400, detail="Username already taken.")

    user = User(username=username, password_hash=hash_password(data.password))
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="Username already taken.")

    return {"token": create_token(user.id), "username": user.username}


@router.post("/login")
def login(data: AuthRequest, db: Session = Depends(get_db)):
    username = data.username.strip().lower()
    user = db.scalar(select(User).where(User.username == username))

    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Wrong username or password.")

    return {"token": create_token(user.id), "username": user.username}


@router.get("/me")
def me(user: User = Depends(get_current_user)):
    return {"username": user.username}