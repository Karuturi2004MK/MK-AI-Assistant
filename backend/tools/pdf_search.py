from langchain_core.tools import tool

from backend.documents import search_document_chunks


@tool
def search_documents(question: str) -> str:
    """Search uploaded PDF documents for relevant information."""
    result = search_document_chunks(question)
    return result or "No matching information found in the documents."