"""
search.py
Plain DuckDuckGo search (no LangChain here). Returns formatted text.
"""
import time

from backend.config import logger, SEARCH_MAX_RESULTS, SEARCH_RETRIES

# Maintained package is `ddgs` (the old `duckduckgo_search` was renamed).
try:
    from ddgs import DDGS
except ImportError:
    try:
        from duckduckgo_search import DDGS  # old package fallback
    except ImportError as exc:
        raise RuntimeError(
            "No DuckDuckGo search package found. Run: pip install -U ddgs"
        ) from exc


def execute_search(
    query: str,
    max_results: int = SEARCH_MAX_RESULTS,
    retries: int = SEARCH_RETRIES,
) -> str:
    """Search DuckDuckGo. Returns formatted text, or "" if every attempt fails."""
    query = (query or "").strip()
    if not query:
        return ""

    for attempt in range(1, retries + 1):
        try:
            logger.info("DuckDuckGo query (attempt %d): %s", attempt, query)

            results = DDGS(timeout=15).text(
                query,
                region="in-en",
                max_results=max_results,
            )

            if results:
                blocks = []
                for r in results:
                    blocks.append(
                        f"Title: {r.get('title', '')}\n"
                        f"URL: {r.get('href', '')}\n"
                        f"Snippet: {r.get('body', '')}"
                    )
                logger.info("DuckDuckGo returned %d results.", len(results))
                return "\n\n".join(blocks)

            logger.warning("DuckDuckGo returned no results (attempt %d).", attempt)

        except Exception as e:
            logger.warning(
                "Search attempt %d failed: %s: %s",
                attempt, type(e).__name__, e,
            )

        if attempt < retries:
            time.sleep(1.5 * attempt)  # back off before retrying

    logger.error("All %d search attempts failed for query: %s", retries, query)
    return ""
