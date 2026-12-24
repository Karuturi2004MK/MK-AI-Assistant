"""
search.py
Plain DuckDuckGo search (no LangChain here). Returns formatted text,
including page text for the top results.
"""
import time
from concurrent.futures import ThreadPoolExecutor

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

PAGES_TO_READ = 2       # how many top results to open
PAGE_CHAR_LIMIT = 1200  # text kept from each page
PAGE_TIMEOUT = 8        # seconds


def fetch_page(url: str) -> str:
    """Return the page text, or "" if the page cannot be read."""
    if not url.startswith("http"):
        return ""
    try:
        page = DDGS(timeout=PAGE_TIMEOUT).extract(url, fmt="text_plain")
        return str(page.get("content", "")).strip()[:PAGE_CHAR_LIMIT]
    except Exception as e:
        # Some sites block this; the snippet is still used.
        logger.warning("Page read failed for %s: %s: %s", url, type(e).__name__, e)
        return ""


def format_results(results: list) -> str:
    """One separate block per source, so facts are not mixed up."""
    urls = [r.get("href", "") for r in results[:PAGES_TO_READ]]
    with ThreadPoolExecutor(max_workers=PAGES_TO_READ) as pool:
        pages = list(pool.map(fetch_page, urls))

    blocks = []
    for i, r in enumerate(results):
        block = (
            f"[Source {i + 1}]\n"
            f"Title: {r.get('title', '')}\n"
            f"URL: {r.get('href', '')}\n"
            f"Snippet: {r.get('body', '')}"
        )
        if i < len(pages) and pages[i]:
            block += f"\nPage text: {pages[i]}"
        blocks.append(block)
    return "\n\n".join(blocks)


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
                logger.info("DuckDuckGo returned %d results.", len(results))
                return format_results(results)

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