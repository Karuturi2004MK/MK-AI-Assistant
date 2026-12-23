"""
stock.py
Live share prices from Yahoo Finance using the yfinance library.
NSE tickers end with .NS and BSE tickers end with .BO (e.g. RELIANCE.NS).
"""
from typing import Optional

from backend.config import logger


try:
    import yfinance as yf
except ImportError:
    yf = None  # the tool will report that yfinance is missing


def resolve_symbol(company: str) -> Optional[str]:
    """Turn a company name (or ticker) into a Yahoo Finance symbol.
    Prefers NSE (.NS), then BSE (.BO), then whatever Yahoo returns first."""
    company = company.strip()
    if not company:
        return None

    # Already looks like a ticker, e.g. "RELIANCE.NS" or "INFY.BO"
    if company.upper().endswith((".NS", ".BO")):
        return company.upper()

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


def fetch_stock_quote(company: str) -> Optional[str]:
    """Return a formatted quote string, or None if anything fails."""
    if yf is None:
        logger.warning("yfinance not installed. Run: pip install -U yfinance")
        return None

    symbol = resolve_symbol(company)
    if not symbol:
        logger.warning("No symbol found for: %s", company)
        return None

    try:
        logger.info("Fetching quote for %s (%s)", company, symbol)
        ticker = yf.Ticker(symbol)

        hist = ticker.history(period="5d", interval="1d")
        if hist.empty:
            return None

        last = float(hist["Close"].iloc[-1])
        last_date = hist.index[-1].strftime("%d %b %Y")
        prev = float(hist["Close"].iloc[-2]) if len(hist) > 1 else None

        info = ticker.fast_info
        try:
            live = info["last_price"]
            if live:
                last = float(live)
        except Exception:
            pass

        if symbol.endswith((".NS", ".BO")):
            currency = "INR"
            exchange = "NSE" if symbol.endswith(".NS") else "BSE"
        else:
            try:
                currency = info["currency"]
            except Exception:
                currency = ""
            exchange = ""

        title = f"{company.title()} ({symbol}{', ' + exchange if exchange else ''})"
        lines = [title, f"Price: {last:,.2f} {currency}".strip()]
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

    except Exception as e:
        logger.warning("Quote fetch failed: %s: %s", type(e).__name__, e)
        return None
