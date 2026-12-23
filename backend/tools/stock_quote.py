from langchain_core.tools import tool

from stock import fetch_stock_quote


@tool
def get_stock_quote(company: str) -> str:
    """Get the latest share/stock price of a listed company (Indian NSE/BSE
    preferred). Input is the company name, e.g. 'Reliance' or 'Infosys'.
    Use this instead of web_search for any share price question."""
    result = fetch_stock_quote(company)
    return result or f"Could not fetch a stock quote for '{company}'."