"""
llm.py
Creates the Groq chat model, plus a version with the tools attached.
"""

from langchain_groq import ChatGroq

from backend.config import GROQ_API_KEY, MODEL_NAME, TEMPERATURE
from backend.tools import TOOLS

# Plain model - used as a fallback
llm = ChatGroq(
    model=MODEL_NAME,
    temperature=TEMPERATURE,
    groq_api_key=GROQ_API_KEY,
)

# Model that can decide to call tools
llm_with_tools = llm.bind_tools(TOOLS)