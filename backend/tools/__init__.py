from backend.tools.lawvyn_ai import lawvyn_info
from backend.tools.pdf_search import search_documents
from backend.tools.stock_quote import get_stock_quote
from backend.tools.web_search import web_search

TOOLS = [
    lawvyn_info,
    search_documents,
    get_stock_quote,
    web_search,
]

TOOLS_BY_NAME = {
    tool.name: tool
    for tool in TOOLS
}