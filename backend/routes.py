"""
routes.py
Page, static files, chats (login required) and /health.
"""
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.chat_service import generate_reply
from backend.config import FRONTEND_DIR, logger
from backend.database import get_db
from backend.dependencies import get_current_user
from backend.models import Conversation, Message, User
from backend.schemas import ChatRequest

router = APIRouter()

NO_CACHE = {"Cache-Control": "no-store"}


def static_file(name: str, media_type: str | None = None):
    return FileResponse(FRONTEND_DIR / name, media_type=media_type, headers=NO_CACHE)


def get_own_conversation(db: Session, session_id: str, user: User) -> Conversation | None:
    """Return the chat if it belongs to this user; hide it if it belongs to someone else."""
    conv = db.scalar(select(Conversation).where(Conversation.session_id == session_id))
    if conv and conv.user_id != user.id:
        raise HTTPException(status_code=404, detail="Chat not found.")
    return conv


# ---------- Page and static files ----------

@router.get("/")
def home():
    return static_file("chatbot.html")


@router.get("/chatbot.css")
def get_css():
    return static_file("chatbot.css", "text/css")


@router.get("/chatbot.js")
def get_js():
    return static_file("chatbot.js", "application/javascript")


# ---------- Chat list and history (own chats only) ----------

@router.get("/conversations")
def list_conversations(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    rows = db.scalars(
        select(Conversation)
        .where(Conversation.user_id == user.id)
        .order_by(Conversation.id.desc())
    ).all()
    return [{"session_id": c.session_id, "title": c.title} for c in rows]


@router.get("/history/{session_id}")
def get_history(session_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    conv = get_own_conversation(db, session_id, user)
    if not conv:
        return []

    rows = db.execute(
        select(Message.role, Message.content)
        .where(Message.conversation_id == conv.id)
        .order_by(Message.id)
    ).all()
    return [{"role": r.role, "content": r.content} for r in rows]

@router.delete("/conversations/{session_id}")
def delete_conversation(session_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    conv = get_own_conversation(db, session_id, user)
    if conv:
        db.delete(conv)
        db.commit()
    return {"status": "deleted"}

# ---------- Chat (login required) ----------

@router.post("/chat")
def chat(
    request: ChatRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    user_message = request.message.strip()
    if not user_message:
        raise HTTPException(status_code=400, detail="Message cannot be empty.")

    try:
        conv = get_own_conversation(db, request.session_id, user)
        if not conv:
            title = user_message if len(user_message) <= 40 else user_message[:40] + "..."
            conv = Conversation(session_id=request.session_id, user_id=user.id, title=title)
            db.add(conv)
            db.flush()

        # reads this chat's OLD messages from the database
        answer = generate_reply(user_message, request.session_id)

        db.add(Message(conversation_id=conv.id, role="user", content=user_message))
        db.add(Message(conversation_id=conv.id, role="assistant", content=answer))
        db.commit()

        return {"response": answer}
    except HTTPException:
        raise
    except Exception:
        db.rollback()
        logger.exception("Chat endpoint failed.")
        raise HTTPException(
            status_code=500,
            detail="Something went wrong while generating the response.",
        )


# ---------- Health check ----------

@router.get("/health")
def health():
    return {"status": "ok"}