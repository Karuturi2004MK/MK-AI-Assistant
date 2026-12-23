"""
company.py
Reads company_info.txt (next to this file) and returns the LawVyn knowledge base.
"""
from pathlib import Path
from typing import Optional

INFO_FILE = Path(__file__).resolve().parent / "company_info.txt"

# Safety limit so a very large file cannot overload the prompt
MAX_CHARS = 30000


def get_full_company_text() -> Optional[str]:
    """Return the complete knowledge base, or None if the file is missing or empty."""
    if not INFO_FILE.exists():
        return None

    text = INFO_FILE.read_text(encoding="utf-8").strip()
    if not text:
        return None

    return text[:MAX_CHARS]


def fetch_company_info(question: str = "") -> Optional[str]:
    """Kept for older code. Always returns the full knowledge base,
    because keyword matching on sections missed answers (typos, rephrased questions)."""
    return get_full_company_text()