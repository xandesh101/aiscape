"""
AISCAPE News Fetcher v2
Expanded source list with financial, market, and semiconductor publications
"""

import feedparser
import hashlib
from datetime import datetime, timezone, timedelta
from typing import Optional
import asyncio

# ─── News Sources ──────────────────────────────────────────────────────────────

SOURCES = [
    # ── Tier 1: Major Financial / Business (weight 1.0) ──────────────────────
    {"url": "https://feeds.reuters.com/reuters/technologyNews", "name": "Reuters Technology", "weight": 1.0},
    {"url": "https://feeds.reuters.com/reuters/businessNews", "name": "Reuters Business", "weight": 1.0},
    {"url": "https://www.cnbc.com/id/19854910/device/rss/rss.html", "name": "CNBC Technology", "weight": 1.0},
    {"url": "https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml", "name": "NYT Technology", "weight": 1.0},
    {"url": "https://www.wsj.com/xml/rss/3_7455.xml", "name": "WSJ Tech", "weight": 1.0},
    {"url": "https://feeds.ft.com/rss/companies-tech", "name": "FT Technology", "weight": 1.0},
    {"url": "https://www.barrons.com/xml/rss/3_7537.xml", "name": "Barrons Tech", "weight": 0.95},

    # ── Tier 2: Semiconductor & AI Specialist (weight 0.95) ───────────────────
    {"url": "https://semiengineering.com/feed/", "name": "SemiEngineering", "weight": 0.95},
    {"url": "https://spectrum.ieee.org/rss/fulltext", "name": "IEEE Spectrum", "weight": 0.95},
    {"url": "https://www.eetimes.com/feed/", "name": "EE Times", "weight": 0.95},
    {"url": "https://semiwiki.com/feed/", "name": "SemiWiki", "weight": 0.95},
    {"url": "https://www.digitimes.com/rss/daily.xml", "name": "DigiTimes", "weight": 0.95},
    {"url": "https://www.tomshardware.com/feeds/all", "name": "Tom's Hardware", "weight": 0.90},
    {"url": "https://www.anandtech.com/rss/", "name": "AnandTech", "weight": 0.90},
    {"url": "https://www.electronicdesign.com/rss.xml", "name": "Electronic Design", "weight": 0.88},
    {"url": "https://www.chipstrat.com/feed", "name": "Chip Strat", "weight": 0.92},

    # ── Tier 3: AI / Tech Industry (weight 0.88) ──────────────────────────────
    {"url": "https://venturebeat.com/category/ai/feed/", "name": "VentureBeat AI", "weight": 0.88},
    {"url": "https://techcrunch.com/category/artificial-intelligence/feed/", "name": "TechCrunch AI", "weight": 0.88},
    {"url": "https://www.theverge.com/rss/index.xml", "name": "The Verge", "weight": 0.85},
    {"url": "https://arstechnica.com/feed/", "name": "Ars Technica", "weight": 0.87},
    {"url": "https://www.wired.com/feed/category/business/latest/rss", "name": "Wired Business", "weight": 0.85},
    {"url": "https://www.technologyreview.com/feed/", "name": "MIT Tech Review", "weight": 0.90},

    # ── Tier 4: Market / Investor Angle (weight 0.90) ─────────────────────────
    {"url": "https://finance.yahoo.com/rss/topstories", "name": "Yahoo Finance", "weight": 0.90},
    {"url": "https://seekingalpha.com/feed.xml", "name": "Seeking Alpha", "weight": 0.88},
    {"url": "https://www.investors.com/ibd-videos/rss-feed/", "name": "Investors Business Daily", "weight": 0.88},
    {"url": "https://feeds.marketwatch.com/marketwatch/topstories/", "name": "MarketWatch", "weight": 0.90},

    # ── Tier 5: Asia / Supply Chain (weight 0.92) ─────────────────────────────
    {"url": "https://asia.nikkei.com/rss/feed/section/tech", "name": "Nikkei Asia Tech", "weight": 0.92},
    {"url": "https://www.kedglobal.com/rss", "name": "Korea Economic Daily", "weight": 0.88},

    # ── Tier 1 Adds: Analyst Newsletters & Deep-Dive Substacks ───────────────
    # Highest signal — industry insiders, institutional-grade analysis
    {"url": "https://semianalysis.substack.com/feed", "name": "SemiAnalysis", "weight": 0.97},
    {"url": "https://www.fabricatedknowledge.com/feed", "name": "Fabricated Knowledge", "weight": 0.95},
    {"url": "https://asianometry.substack.com/feed", "name": "Asianometry Newsletter", "weight": 0.95},
    {"url": "https://thesemiconductornewsletter.substack.com/feed", "name": "The Semiconductor Newsletter", "weight": 0.93},
    {"url": "https://nathanbenaich.substack.com/feed", "name": "State of AI (Benaich)", "weight": 0.92},
    {"url": "https://marklapedus.substack.com/feed", "name": "Chip Letter (Lapedus)", "weight": 0.93},
    {"url": "https://semivision.substack.com/feed", "name": "Semi Vision", "weight": 0.91},
    {"url": "https://www.trendforce.com/presscenter/news/rss", "name": "TrendForce", "weight": 0.93},
    {"url": "https://www.datacenterknowledge.com/feed", "name": "Data Center Knowledge", "weight": 0.91},
    {"url": "https://www.nextplatform.com/feed/", "name": "Next Platform", "weight": 0.92},

    # ── Tier 2 Adds: Regional English Coverage ────────────────────────────────
    # Asia ground-truth + geopolitics from non-US perspectives
    {"url": "https://focustaiwan.tw/rss/technology", "name": "Focus Taiwan", "weight": 0.90},
    {"url": "https://www.taipeitimes.com/rss/biz", "name": "Taipei Times Business", "weight": 0.88},
    {"url": "https://restofworld.org/feed/", "name": "Rest of World", "weight": 0.88},
    {"url": "https://www.scmp.com/rss/91/feed", "name": "SCMP Technology", "weight": 0.89},
    {"url": "https://thediplomat.com/feed/", "name": "The Diplomat", "weight": 0.87},
    {"url": "https://www.csis.org/rss.xml", "name": "CSIS", "weight": 0.86},

    # ── Google News Dynamic Feeds (weight 0.85) ───────────────────────────────
    {"url": "https://news.google.com/rss/search?q=nvidia+amd+chip+semiconductor&hl=en-US&gl=US&ceid=US:en", "name": "Google News: Chips", "weight": 0.85},
    {"url": "https://news.google.com/rss/search?q=TSMC+Samsung+foundry+fab&hl=en-US&gl=US&ceid=US:en", "name": "Google News: Foundry", "weight": 0.85},
    {"url": "https://news.google.com/rss/search?q=ASML+KLA+semiconductor+equipment&hl=en-US&gl=US&ceid=US:en", "name": "Google News: Equipment", "weight": 0.85},
    {"url": "https://news.google.com/rss/search?q=AI+chip+supply+chain+2025&hl=en-US&gl=US&ceid=US:en", "name": "Google News: AI Supply", "weight": 0.85},
    {"url": "https://news.google.com/rss/search?q=HBM+memory+SK+Hynix+Micron&hl=en-US&gl=US&ceid=US:en", "name": "Google News: HBM", "weight": 0.85},
    {"url": "https://news.google.com/rss/search?q=openai+anthropic+google+deepmind+AI&hl=en-US&gl=US&ceid=US:en", "name": "Google News: AI Labs", "weight": 0.85},
    {"url": "https://news.google.com/rss/search?q=semiconductor+export+controls+china&hl=en-US&gl=US&ceid=US:en", "name": "Google News: Export Controls", "weight": 0.87},
]

# ─── Relevance Keywords ────────────────────────────────────────────────────────

HIGH_RELEVANCE = [
    # Companies
    "nvidia", "amd", "tsmc", "asml", "samsung", "intel", "qualcomm", "cerebras",
    "micron", "sk hynix", "applied materials", "amat", "kla", "lam research",
    "openai", "anthropic", "google deepmind", "meta ai", "microsoft azure",
    "arm", "broadcom", "marvell", "groq", "tenstorrent",

    # Products / Processes
    "blackwell", "hopper", "h100", "h200", "b200", "gb200",
    "hbm", "hbm3", "hbm3e", "cowos", "euv", "high-na", "2nm", "3nm",
    "gaudi", "tpu", "npu", "gpu cluster", "ai accelerator",

    # Concepts
    "semiconductor", "chip", "wafer", "foundry", "fab", "lithography",
    "ai inference", "ai training", "gpu shortage", "chip shortage",
    "supply chain", "export control", "packaging", "yield",
    "data center", "power consumption", "memory bandwidth",

    # Market signals
    "capex", "earnings", "guidance", "shipment", "revenue",
    "analyst", "stock", "valuation", "investment"
]

MEDIUM_RELEVANCE = [
    "artificial intelligence", "machine learning", "llm", "large language model",
    "cloud computing", "hyperscaler", "aws", "azure", "gcp",
    "moore's law", "transistor", "silicon", "processor",
    "robotics", "autonomous", "edge computing"
]

# ─── Scoring ──────────────────────────────────────────────────────────────────

def score_story(title: str, summary: str, source_weight: float, published: datetime) -> float:
    text = (title + " " + (summary or "")).lower()

    # Keyword scoring
    high_hits = sum(1 for kw in HIGH_RELEVANCE if kw in text)
    med_hits = sum(1 for kw in MEDIUM_RELEVANCE if kw in text)
    keyword_score = min((high_hits * 0.15 + med_hits * 0.05), 1.0)

    # Recency score (decay over 7 days)
    now = datetime.now(timezone.utc)
    if published.tzinfo is None:
        published = published.replace(tzinfo=timezone.utc)
    age_hours = (now - published).total_seconds() / 3600
    recency_score = max(0, 1 - (age_hours / (7 * 24)))

    # Final weighted score — keyword signal matters most
    score = (source_weight * 0.25) + (keyword_score * 0.55) + (recency_score * 0.20)
    return round(score, 3)

def parse_date(entry) -> datetime:
    try:
        if hasattr(entry, 'published_parsed') and entry.published_parsed:
            return datetime(*entry.published_parsed[:6], tzinfo=timezone.utc)
    except Exception:
        pass
    return datetime.now(timezone.utc)

def make_id(url: str) -> str:
    return hashlib.md5(url.encode()).hexdigest()[:12]

# ─── Fetcher ──────────────────────────────────────────────────────────────────

async def fetch_feed(source: dict) -> list:
    stories = []
    try:
        feed = feedparser.parse(source["url"])
        for entry in feed.entries[:12]:
            title = entry.get("title", "").strip()
            summary = entry.get("summary", "").strip()
            url = entry.get("link", "")
            published = parse_date(entry)

            # Clean Google News titles (remove source suffix)
            if " - " in title:
                parts = title.rsplit(" - ", 1)
                title = parts[0].strip()

            if not title or not url:
                continue

            score = score_story(title, summary, source["weight"], published)

            # Hard gate: must have at least 1 HIGH_RELEVANCE keyword hit
            # This prevents high-weight sources from passing on topic-irrelevant articles
            text_check = (title + " " + (summary or "")).lower()
            has_keyword = any(kw in text_check for kw in HIGH_RELEVANCE)

            if score > 0.18 and has_keyword:
                stories.append({
                    "id": make_id(url),
                    "title": title,
                    "source": source["name"],
                    "url": url,
                    "summary": summary[:400] if summary else "",
                    "published_at": published.isoformat(),
                    "relevance_score": score
                })
    except Exception as e:
        print(f"Feed error [{source['name']}]: {e}")
    return stories


async def fetch_trending_stories(limit: int = 20) -> list:
    """Fetch all feeds, deduplicate, filter to 3 months, sort by blended relevance+recency, return top 20."""
    tasks = [fetch_feed(source) for source in SOURCES]
    results = await asyncio.gather(*tasks, return_exceptions=True)

    cutoff = datetime.now(timezone.utc) - timedelta(days=90)

    all_stories = {}
    for result in results:
        if isinstance(result, Exception):
            continue
        for story in result:
            sid = story["id"]
            if sid not in all_stories or story["relevance_score"] > all_stories[sid]["relevance_score"]:
                all_stories[sid] = story

    # Apply 3-month cutoff
    filtered = []
    now = datetime.now(timezone.utc)
    for story in all_stories.values():
        try:
            pub = datetime.fromisoformat(story["published_at"])
            if pub.tzinfo is None:
                pub = pub.replace(tzinfo=timezone.utc)
            if pub >= cutoff:
                # Recency score: 1.0 = just published, 0.0 = 90 days old
                age_days = (now - pub).total_seconds() / 86400
                recency = max(0.0, 1.0 - (age_days / 90))
                # Blended sort score: 50% relevance, 50% recency
                story["_sort_score"] = (story["relevance_score"] * 0.5) + (recency * 0.5)
                filtered.append(story)
        except Exception:
            continue

    filtered.sort(key=lambda x: x["_sort_score"], reverse=True)

    # ── Entity cap: no single company/topic appears more than 3 times ─────────
    # Covers the case where one company dominates the news cycle (e.g. 10 Broadcom stories).
    # We scan each story title for known high-profile entities and count appearances.
    # Stories beyond the cap are pushed to the back so the list still reaches `limit`.
    ENTITY_KEYWORDS = [
        "broadcom", "nvidia", "amd", "intel", "tsmc", "samsung", "qualcomm",
        "apple", "microsoft", "google", "meta", "amazon", "openai", "anthropic",
        "asml", "micron", "sk hynix", "arm", "huawei", "deepseek", "groq",
    ]
    MAX_PER_ENTITY = 3

    entity_counts: dict[str, int] = {}
    capped: list  = []
    overflow: list = []

    for story in filtered:
        text = story["title"].lower()
        matched = next((e for e in ENTITY_KEYWORDS if e in text), None)
        if matched:
            count = entity_counts.get(matched, 0)
            if count >= MAX_PER_ENTITY:
                overflow.append(story)
                continue
            entity_counts[matched] = count + 1
        capped.append(story)

    # Append overflow at the end so we can still fill `limit` if needed
    return (capped + overflow)[:limit]