from langchain_core.tools import tool

from backend.company import get_full_company_text


@tool
def lawvyn_info(question: str) -> str:
    """Get verified facts about the company LawVyn.ai."""
    result = get_full_company_text()
    return result or "No information about LawVyn.ai is available."