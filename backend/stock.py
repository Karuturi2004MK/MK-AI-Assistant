"""
stock.py
Share prices from Yahoo Finance using the yfinance library.
NSE tickers end with .NS and BSE tickers end with .BO (e.g. RELIANCE.NS).
"""
import time
from typing import Optional

from backend.config import logger


try:
    import yfinance as yf
    # Vercel allows writing only under /tmp.
    yf.set_tz_cache_location("/tmp/yfinance")
except ImportError:
    yf = None  # the tool will report that yfinance is missing

# Popular names, so these do not depend on Yahoo's symbol search.
KNOWN_SYMBOLS = {
    "reliance": "RELIANCE.NS",
    "reliance industries": "RELIANCE.NS",
    "tcs": "TCS.NS",
    "infosys": "INFY.NS",
    "wipro": "WIPRO.NS",
    "hdfc bank": "HDFCBANK.NS",
    "icici bank": "ICICIBANK.NS",
    "sbi": "SBIN.NS",
    "state bank of india": "SBIN.NS",
    "itc": "ITC.NS",
    "airtel": "BHARTIARTL.NS",
    "bharti airtel": "BHARTIARTL.NS",
}
RETRIES = 2


def resolve_symbol(company: str) -> Optional[str]:
    """Turn a company name (or ticker) into a Yahoo Finance symbol.
    Prefers NSE (.NS), then BSE (.BO), then whatever Yahoo returns first."""
    company = company.strip()
    if not company:
        return None

    if company.upper().endswith((".NS", ".BO")):
        return company.upper()

    name = company.lower().removesuffix(" limited").removesuffix(" ltd").strip()
    if name in KNOWN_SYMBOLS:
        return KNOWN_SYMBOLS[name]

    try:
        quotes = yf.Search(company, max_results=8).quotes
        symbols = [q.get("symbol", "") for q in quotes if q.get("symbol")]
        for suffix in (".NS", ".BO"):
            for sym in symbols:
                if sym.endswith(suffix):
                    return sym
        if symbols:
            return symbols[0]
    except Exception as e:
        logger.warning("Symbol lookup failed: %s: %s", type(e).__name__, e)

    return None


def get_history(symbol: str):
    """Return recent daily prices, retrying once. None if it fails."""
    for attempt in range(1, RETRIES + 1):
        try:
            hist = yf.Ticker(symbol).history(period="5d", interval="1d")
            hist = hist.dropna(subset=["Close"]) if not hist.empty else hist
            if not hist.empty:
                return hist
            logger.warning("No price data for %s (attempt %d)", symbol, attempt)
        except Exception as e:
            logger.warning(
                "Quote fetch failed for %s (attempt %d): %s: %s",
                symbol, attempt, type(e).__name__, e,
            )
        if attempt < RETRIES:
            time.sleep(1.5)
    return None


def fetch_stock_quote(company: str) -> Optional[str]:
    """Return a formatted quote string, or None if anything fails."""
    if yf is None:
        logger.warning("yfinance not installed. Run: pip install -U yfinance")
        return None

    symbol = resolve_symbol(company)
    if not symbol:
        logger.warning("No symbol found for: %s", company)
        return None

    logger.info("Fetching quote for %s (%s)", company, symbol)
    hist = get_history(symbol)
    if hist is None:
        return None

    last = float(hist["Close"].iloc[-1])
    prev = float(hist["Close"].iloc[-2]) if len(hist) > 1 else None
    last_date = hist.index[-1].strftime("%d %b %Y")

    currency, exchange = "", ""
    if symbol.endswith((".NS", ".BO")):
        currency = "INR"
        exchange = "NSE" if symbol.endswith(".NS") else "BSE"

    try:
        info = yf.Ticker(symbol).fast_info
        currency = currency or info["currency"]
        live = info["last_price"]
        if live:
            last = float(live)
    except Exception as e:
        logger.warning("Live price unavailable: %s: %s", type(e).__name__, e)

    lines = [
        f"{company.title()} ({symbol}{', ' + exchange if exchange else ''})",
        f"Price: {last:,.2f} {currency}".strip(),
    ]
    if prev:
        change = last - prev
        lines.append(
            f"Change vs previous close: {change:+,.2f} ({change / prev * 100:+.2f}%)"
        )
    lines.append(f"Latest trading data date: {last_date}")
    lines.append(
        "Source: Yahoo Finance. Quotes may be delayed by up to ~15 "
        "minutes, and show the last close when the market is shut."
    )
    return "\n".join(lines)