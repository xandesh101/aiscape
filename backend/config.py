"""
AISCAPE Backend — Shared configuration
All modules import from here to avoid circular deps and duplicated constants.
"""

import os
import anthropic
from dotenv import load_dotenv

load_dotenv()

# ── Anthropic client ──────────────────────────────────────────────────────────
client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))

# ── Five analysis dimensions ───────────────────────────────────────────────────
CATEGORIES = {
    "market_investment":    { "label": "Market & Investment",    "emoji": "🏦", "search_hint": "stock earnings analyst rating capex funding" },
    "geopolitics_trade":    { "label": "Geopolitics & Trade",    "emoji": "🌐", "search_hint": "export controls tariffs CHIPS Act Taiwan US China" },
    "manufacturing_supply": { "label": "Manufacturing & Supply", "emoji": "🏭", "search_hint": "TSMC Samsung foundry ASML fab packaging HBM yield" },
    "silicon_architecture": { "label": "Silicon & Architecture", "emoji": "⚡", "search_hint": "chip design GPU CPU process node architecture launch" },
    "ai_deployment":        { "label": "AI Models & Deployment", "emoji": "🤖", "search_hint": "LLM inference enterprise AI cloud deployment model" },
}

# ── News search ────────────────────────────────────────────────────────────────
SEARCH_FEED = "https://news.google.com/rss/search?q={query}&hl=en-US&gl=US&ceid=US:en"

# ── HTTP headers for article scraping ─────────────────────────────────────────
SCRAPER_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/120.0.0.0 Safari/537.36"
    )
}
