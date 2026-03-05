"""
AISCAPE — Article Scraper
Fetches and extracts readable text content from article URLs.
"""

import requests
from bs4 import BeautifulSoup
from config import SCRAPER_HEADERS


def fetch_article_content(url: str, max_chars: int = 2500) -> str:
    """
    Fetch a URL and return up to max_chars of main body text.
    Returns empty string on any failure.
    """
    try:
        resp = requests.get(url, headers=SCRAPER_HEADERS, timeout=8, allow_redirects=True)
        if resp.status_code != 200:
            return ""

        soup = BeautifulSoup(resp.text, "lxml")

        # Strip noise elements
        for tag in soup(["script", "style", "nav", "header", "footer", "aside", "figure", "iframe"]):
            tag.decompose()

        # Try semantic article containers first, then fall back to all <p> tags
        container = (
            soup.find("article") or
            soup.find("main") or
            soup.find("div", class_=lambda c: c and any(
                x in str(c).lower() for x in ["article", "content", "story", "body"]
            ))
        )
        paragraphs = container.find_all("p") if container else soup.find_all("p")

        text = " ".join(
            p.get_text(strip=True) for p in paragraphs
            if len(p.get_text(strip=True)) > 40
        )
        return text[:max_chars] if text else ""

    except Exception as e:
        print(f"    Content fetch error: {e}")
        return ""
