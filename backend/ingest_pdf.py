"""
Usage (from the backend folder):
    python ingest_pdf.py "C:\\path\\to\\mydocument.pdf"
"""
import sys
from pathlib import Path

from pypdf import PdfReader
from sqlalchemy import delete

from database import SessionLocal
from models import DocumentChunk


def split_text(text: str, size: int = 1000, overlap: int = 200):
    """Cut text into pieces of about `size` characters, overlapping a little."""
    text = " ".join(text.split())
    pieces = []
    start = 0
    while start < len(text):
        pieces.append(text[start:start + size])
        start += size - overlap
    return pieces


def ingest(pdf_path: str):
    path = Path(pdf_path)
    if not path.exists():
        print("File not found:", path)
        return

    reader = PdfReader(str(path))
    total = 0

    with SessionLocal() as db:
        # Remove old copy of the same file, so running twice does not duplicate
        db.execute(delete(DocumentChunk).where(DocumentChunk.source == path.name))

        for page_number, page in enumerate(reader.pages, start=1):
            text = page.extract_text() or ""
            for piece in split_text(text):
                if piece.strip():
                    db.add(DocumentChunk(source=path.name, page=page_number, content=piece))
                    total += 1

        db.commit()

    if total == 0:
        print("No text found. This PDF may be scanned images (needs OCR).")
    else:
        print(f"Done: saved {total} pieces from {path.name}")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print('Usage: python ingest_pdf.py "path\\to\\file.pdf"')
    else:
        ingest(sys.argv[1])