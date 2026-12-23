from sqlalchemy import select

from backend.database import SessionLocal
from backend.models import Conversation, Message


def load_history(session_id: str, limit: int = 20):
    """Get the last `limit` messages for this session, oldest first."""
    with SessionLocal() as db:
        rows = db.execute(
            select(Message.role, Message.content)
            .join(Conversation)
            .where(Conversation.session_id == session_id)
            .order_by(Message.id.desc())
            .limit(limit)
        ).all()

    return list(reversed(rows))