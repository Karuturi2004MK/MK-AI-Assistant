"""
Tools the LLM is allowed to call.
To add a tool: create a new file in this folder, import it here,
and add it to TOOLS.
"""
from .web_search import web_search
from .stock_quote import get_stock_quote
from .lawvyn_ai import lawvyn_info
from .pdf_search import search_documents


TOOLS = [web_search, get_stock_quote, lawvyn_info, search_documents]
TOOLS_BY_NAME = {t.name: t for t in TOOLS}

__all__ = ["TOOLS", "TOOLS_BY_NAME", "web_search", "get_stock_quote", "lawvyn_info","search_documents"]