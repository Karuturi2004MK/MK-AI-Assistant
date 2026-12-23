from langchain_core.tools import tool

from search import execute_search


@tool
def web_search(query: str) -> str:
    """Search the internet. Use for current or recent information (news,
    who currently holds a post, latest versions, events, weather)
    or facts you are unsure of. Input is a short search query."""
    result = execute_search(query)
    return result or "Search failed or returned no results."