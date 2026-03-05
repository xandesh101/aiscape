"""
AISCAPE — Summary Builder
Generates the "headline||body" summary string shown in the summary bar.
"""

import json
from config import client


def build_summary(story_title: str, story_content: str, connections: list) -> str:
    """
    Generate a two-part editorial summary grounded in real article content.
    Returns "headline||body" (frontend splits on "||").
    Falls back to "||<raw text>" if JSON parsing fails.
    """
    connection_texts = " | ".join(c for c in connections if c)[:600]

    prompt = f"""You are a senior technology correspondent writing in the style of The Wall Street Journal or The New York Times. You've read the full article below.

Article: "{story_title}"
Content: {story_content[:800] if story_content else ""}
Cross-category insights: {connection_texts}

Return ONLY a JSON object with two keys:

"headline": a 6-10 word punchy editorial headline that captures the single most important structural insight (e.g. "Memory Bottleneck Emerges as AI's True Constraint"). No colon. No markdown. No quotes inside the string.

"body": exactly 3 sentences explaining what this story signals across markets, geopolitics, supply chain, technology, and AI deployment. Open with the most consequential finding. Explain the structural mechanism. Ground every claim in what the article actually reports. Precise, authoritative, no em dashes, no markdown.

Return only the raw JSON object. No code fences, no preamble."""

    raw_text = ""
    try:
        message  = client.messages.create(
            model="claude-haiku-4-5-20251001",
            max_tokens=220,
            messages=[{"role": "user", "content": prompt}]
        )
        raw_text = message.content[0].text.strip().replace("```json", "").replace("```", "").strip()
        parsed   = json.loads(raw_text)
        return f"{parsed.get('headline', '')}||{parsed.get('body', '')}"

    except Exception:
        # Best-effort fallback — strip any leading markdown heading
        if raw_text:
            cleaned = "\n".join(l for l in raw_text.splitlines() if not l.startswith("#")).strip()
            return f"||{cleaned}"
        return ""
