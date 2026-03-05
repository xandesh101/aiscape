"""
AISCAPE — Connection Builder
Given two article contents, generates the TLDR bullets and prose analysis for one category node.
"""

import json
from config import client, CATEGORIES


def build_connections_from_content(
    story_title: str,
    story_content: str,
    category: str,
    article_title: str,
    article_content: str,
) -> dict:
    """
    Single Claude call that returns both outputs for one category node:
      - "tldr":              list of 5 punchy insight strings
      - "connection_reason": 5-6 sentence prose analysis string
    Returns {"connection_reason": "", "tldr": []} on failure.
    """
    cat_info = CATEGORIES.get(category, CATEGORIES["ai_deployment"])

    prompt = f"""You are a senior technology correspondent in the style of The Wall Street Journal or The New York Times. You've just read two articles and need to produce two outputs about how they connect at the hardware, market, geopolitical, or deployment level.

SOURCE STORY:
Title: {story_title}
Content: {story_content[:1000] if story_content else "No content available"}

CONNECTED ARTICLE ({cat_info["label"]}):
Title: {article_title}
Content: {article_content[:1000] if article_content else "No content available"}

Return ONLY a JSON object with exactly two keys:

"tldr": an array of exactly 5 strings. Each string is one punchy, specific insight a reader must know — the kind of bullet a senior analyst would put in a briefing note. Each bullet should be a complete sentence, under 20 words, grounded in what the articles actually report. No vague generalities. Start each with the most important word or entity (e.g. "TSMC's...", "Samsung faces...", "Export controls are...").

"connection_reason": a single string of 5 to 6 sentences of in-depth prose analysis structured as: (1) the most consequential cross-article insight, (2) the underlying structural mechanism, (3) specific grounded details — companies, figures, timelines, (4) what this means for {cat_info["label"]} specifically, (5) the forward implication to watch. Authoritative, precise, no em dashes, no bullet points, no references to "these articles".

Return only the raw JSON object. No markdown, no code fences, no preamble."""

    try:
        message = client.messages.create(
            model="claude-haiku-4-5-20251001",
            max_tokens=600,
            messages=[{"role": "user", "content": prompt}]
        )
        raw    = message.content[0].text.strip().replace("```json", "").replace("```", "").strip()
        parsed = json.loads(raw)
        return {
            "connection_reason": parsed.get("connection_reason", ""),
            "tldr":              parsed.get("tldr", [])[:5],
        }
    except Exception as e:
        print(f"    Connection parse error: {e}")
        return {"connection_reason": "", "tldr": []}
