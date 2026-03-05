"""
AISCAPE — Chain Generator (orchestrator)
Coordinates the full pipeline: queries → search → scrape → connect → summarise.
Heavy logic lives in services/ and the other agents/.
"""

from typing import Optional

from config import CATEGORIES
from services.article_scraper import fetch_article_content
from services.news_search import get_search_queries, search_articles
from agents.connection_builder import build_connections_from_content
from agents.summary_builder import build_summary


async def generate_chain(
    story_id: str,
    story_title: Optional[str],
    story_summary: str = "",
) -> Optional[dict]:
    """
    Full pipeline for one story. Returns the chain dict or None on failure.

    Pipeline:
      1. Ask Claude for one search query per category
      2. For each category: search → fetch top article → scrape content
      3. Build connection_reason + tldr for each category node
      4. Build editorial summary across all connections
      5. Assemble final graph (trigger node + category nodes + edges)
    """
    if not story_title:
        return None

    print(f"\n--- Generating chain: {story_title} ---")

    # Step 1 — search queries
    print("  Generating search queries…")
    queries = get_search_queries(story_title, story_summary)
    if not queries:
        print("  Failed to get search queries")
        return None
    print(f"  Got {len(queries)} queries")

    # Steps 2–3 — per-category search → scrape → connect
    related_nodes         = []
    edges                 = []
    all_connection_reasons = []

    for q in queries:
        category     = q.get("category", "ai_deployment")
        search_query = q.get("search_query", "")
        cat_info     = CATEGORIES.get(category, CATEGORIES["ai_deployment"])

        print(f"  [{category}] Searching: {search_query}")
        articles = search_articles(search_query, max_results=5)

        if not articles:
            print(f"    No articles found, skipping")
            continue

        best = articles[0]
        print(f"    Fetching content: {best['title'][:60]}…")
        article_content = fetch_article_content(best["url"])
        print(f"    Got {len(article_content)} chars")

        result = build_connections_from_content(
            story_title=story_title,
            story_content=story_summary,
            category=category,
            article_title=best["title"],
            article_content=article_content,
        )

        connection_reason = result["connection_reason"]
        tldr              = result["tldr"]
        all_connection_reasons.append(connection_reason)

        node_id = f"node_{category}"
        related_nodes.append({
            "id": node_id,
            "data": {
                "category":          category,
                "category_label":    cat_info["label"],
                "category_emoji":    cat_info["emoji"],
                "connection_reason": connection_reason,
                "tldr":              tldr,
                "is_trigger":        False,
                "articles":          [best] + articles[1:],
            },
            "position": {"x": 0, "y": 0},
        })
        edges.append({
            "id":     f"trigger-{node_id}",
            "source": "trigger",
            "target": node_id,
            "label":  connection_reason,
        })

    if not related_nodes:
        return None

    # Step 4 — summary
    summary = build_summary(story_title, story_summary, all_connection_reasons)

    # Step 5 — trigger node
    trigger_node = {
        "id": "trigger",
        "data": {
            "title":            story_title,
            "url":              "",
            "source":           "",
            "published":        "",
            "category":         "trigger",
            "category_label":   "Source Story",
            "category_emoji":   "📰",
            "connection_reason": "",
            "is_trigger":       True,
            "other_articles":   [],
        },
        "position": {"x": 0, "y": 0},
    }

    print(f"  Built: {len(related_nodes) + 1} nodes, {len(edges)} edges")

    return {
        "story_id":    story_id,
        "story_title": story_title,
        "nodes":       [trigger_node] + related_nodes,
        "edges":       edges,
        "summary":     summary,
        "chain_depth": 1,
    }
