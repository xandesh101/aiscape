"""
AISCAPE — News Search Service
Generates per-category search queries via Claude, then fetches articles from Google News RSS.
"""

import json
import feedparser
from datetime import datetime, timezone, timedelta
from typing import Optional

from config import client, CATEGORIES, SEARCH_FEED


def get_search_queries(story_title: str, story_summary: str) -> Optional[list]:
    """
    Ask Claude (Haiku) for the best Google News search query per category.
    Returns a list of {"category": ..., "search_query": ...} dicts, or None on failure.
    """
    category_list = "\n".join(
        f'- "{k}": {v["label"]} — {v["search_hint"]}'
        for k, v in CATEGORIES.items()
    )

    prompt = f"""You are a senior technology correspondent covering AI, semiconductors, geopolitics, markets, and supply chains.

Story: "{story_title}"
Summary: {story_summary[:300] if story_summary else ""}

For each category below, give the best 3-5 word Google News search query to find a real related article.
The query should find articles that genuinely connect to this story across markets, policy, supply chain, technology, and deployment.

Categories:
{category_list}

Return ONLY valid JSON:
{{
  "queries": [
    {{"category": "market_investment",    "search_query": "..."}},
    {{"category": "geopolitics_trade",    "search_query": "..."}},
    {{"category": "manufacturing_supply", "search_query": "..."}},
    {{"category": "silicon_architecture", "search_query": "..."}},
    {{"category": "ai_deployment",        "search_query": "..."}}
  ]
}}"""

    try:
        message = client.messages.create(
            model="claude-haiku-4-5-20251001",
            max_tokens=300,
            messages=[{"role": "user", "content": prompt}]
        )
        text = message.content[0].text.strip().replace("```json", "").replace("```", "").strip()
        return json.loads(text).get("queries", [])
    except Exception as e:
        print(f"Query generation error: {e}")
        return None


def search_articles(query: str, max_results: int = 5) -> list:
    """
    Search Google News RSS for articles matching query.
    Uses a 3-year window to find rich structural connections.
    Returns a list of article dicts.
    """
    articles = []
    try:
        three_years_ago = (datetime.now() - timedelta(days=1095)).strftime("%Y-%m-%d")
        dated_query = f"{query} after:{three_years_ago}"
        url  = SEARCH_FEED.format(query=dated_query.replace(" ", "+"))
        feed = feedparser.parse(url)

        for entry in feed.entries[:max_results]:
            title  = entry.get("title", "").strip()
            link   = entry.get("link", "")
            source = ""

            if " - " in title:
                parts  = title.rsplit(" - ", 1)
                title  = parts[0].strip()
                source = parts[1].strip()

            try:
                published = datetime(*entry.published_parsed[:6], tzinfo=timezone.utc)
                pub_str   = published.strftime("%b %d, %Y")
            except Exception:
                pub_str = ""

            if title and link:
                articles.append({
                    "title":     title[:140],
                    "url":       link,
                    "source":    source,
                    "published": pub_str,
                    "content":   "",
                })

    except Exception as e:
        print(f"  Search error for '{query}': {e}")

    return articles
