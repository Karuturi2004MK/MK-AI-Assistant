import re

from sqlalchemy import func, select

from backend.database import SessionLocal
from backend.models import DocumentChunk


def search_document_chunks(question: str, limit: int = 4) -> str | None:
    """Find the handbook pieces that match the question. Returns text or None."""
    words = [w for w in re.findall(r"[A-Za-z0-9]+", question.lower()) if len(w) > 2]
    if not words:
        return None

    query = func.to_tsquery("english", " | ".join(words))
    vector = func.to_tsvector("english", DocumentChunk.content)

    with SessionLocal() as db:
        rows = db.execute(
            select(DocumentChunk.source, DocumentChunk.page, DocumentChunk.content)
            .where(vector.op("@@")(query))
            .order_by(func.ts_rank(vector, query).desc())
            .limit(limit)
        ).all()

    if not rows:
        return None

    return "\n\n".join(f"[{src}, page {page}]\n{content}" for src, page, content in rows)