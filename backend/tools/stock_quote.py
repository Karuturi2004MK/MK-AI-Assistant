from langchain_core.tools import tool

from backend.stock import fetch_stock_quote


@tool
def get_stock_quote(company: str) -> str:
    """Get the latest share/stock price of a listed company."""
    result = fetch_stock_quote(company)
    return result or f"Could not fetch a stock quote for '{company}'."