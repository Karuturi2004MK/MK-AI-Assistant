from langchain_core.tools import tool

from company import get_full_company_text


@tool
def lawvyn_info(question: str) -> str:
    """Get verified facts about the company LawVyn.ai: what it does, its
    products and features, founders and leadership (CEO, CTO, CRO),
    website, target customers and security statements. Input is the
    user's question about LawVyn.ai. Use this for any question that
    mentions LawVyn or LawVyn.ai."""
    result = get_full_company_text()
    return result or "No information about LawVyn.ai is available."