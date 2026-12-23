from langchain_core.tools import tool

from documents import search_document_chunks


@tool
def search_documents(question: str) -> str:
    """Search the uploaded PDF documents (such as the Signitives Employee
    Handbook). Use this for questions about company policies, leave,
    salary, benefits, expenses, notice period and anything else from the
    user's own documents. Input is the user's question or a few keywords."""
    result = search_document_chunks(question)
    return result or "No matching information found in the documents."