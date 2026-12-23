from langchain_core.tools import tool

from backend.search import execute_search


@tool
def web_search(query: str) -> str:
    """Search the internet for current or recent information."""
    result = execute_search(query)
    return result or "Search failed or returned no results."