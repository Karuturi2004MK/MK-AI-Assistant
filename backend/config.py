"""
config.py
Central place for paths, environment variables, logging and settings.
Everything else imports from here.
"""
import os
import logging
from pathlib import Path

from dotenv import load_dotenv

# ...\office projects\backend
BASE_DIR = Path(__file__).resolve().parent

# ...\office projects  and  ...\office projects\frontend
PROJECT_ROOT = BASE_DIR.parent
FRONTEND_DIR = PROJECT_ROOT / "frontend"

# Look for .env in the project root and also inside backend
load_dotenv(PROJECT_ROOT / ".env")
load_dotenv(BASE_DIR / ".env")

# ---------- Logging ----------
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(name)s - %(message)s",
)
logger = logging.getLogger("mk_ai_chatbot")

# ---------- Secrets ----------
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
if not GROQ_API_KEY:
    raise RuntimeError(
        "GROQ_API_KEY is missing. Add it to your .env file "
        f"(looked in {PROJECT_ROOT} and {BASE_DIR})."
    )

# ---------- Settings (change these here) ----------
MODEL_NAME = "openai/gpt-oss-120b"
TEMPERATURE = 0.2

SEARCH_MAX_RESULTS = 5      # results returned per search
SEARCH_RETRIES = 3          # attempts before giving up

MAX_TOOL_ITERATIONS = 5
     # how many tool rounds the LLM may use per question
MAX_HISTORY_MESSAGES = 60   # 30 user + 30 assistant messages kept per session